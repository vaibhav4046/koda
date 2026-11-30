/**
 * GET /api/vault/[slug]/fulltext: the paper's full text for the reader.
 * Order: cached vault/raw/<slug>.md (if it already holds full text) -> huggingface.co/papers/<id>.md -> arXiv abstract.
 * Fetched text is sanitized; it is cached to vault/raw only when no raw file exists yet (raw sources are write-once).
 */
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { QUARANTINE_RISK } from "@/lib/safety/policy";
import { sanitizeUntrusted } from "@/lib/safety/sanitizer";
import type { VaultNote } from "@/lib/types";
import { getNote } from "@/lib/vault/obsidian";
import { fetchWithRetry } from "@/lib/watch/http";
import { newWikiRun, wikiPaths, writeRaw } from "@/lib/wiki/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_CHARS = 80_000;
const FULL_MARK = "## Full text (sanitized)";
const ARXIV_ID = /^\d{4}\.\d{4,5}$/;

export interface FullTextResponse {
  slug: string;
  source: "cache" | "huggingface" | "arxiv-abstract";
  markdown: string;
  cached: boolean;
  arxivUrl?: string;
  riskScore: number;
}

/** HF's arXiv-HTML markdown carries LaTeX render residue and inline links our safe renderer shows raw. */
function tidy(md: string): string {
  return md
    .replace(/^[\s\S]*?Markdown Content:\s*/, "")
    .replace(/\{\}\^\{[^{}]*\}/g, "")
    .replace(/start_[A-Z]+[\s\S]{0,80}?end_[A-Z]+/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\((?:https?:|#)[^)]*\)/g, "$1")
    .replace(/\\(usetikzlibrary|lx@\w+)\S*/g, "")
    .replace(/^#{5,6}\s/gm, "#### ")
    .replace(/\n{3,}/g, "\n\n")
    .slice(0, MAX_CHARS)
    .trim();
}

async function fetchHf(arxivId: string): Promise<string | null> {
  try {
    const res = await fetchWithRetry(`https://huggingface.co/papers/${arxivId}.md`, { retries: 1, timeoutMs: 15_000 });
    if (!res.headers.get("content-type")?.includes("markdown")) return null;
    const text = tidy(await res.text());
    return text.length > 400 ? text : null;
  } catch {
    return null;
  }
}

async function fetchArxivAbstract(arxivId: string): Promise<string | null> {
  try {
    const res = await fetchWithRetry(`https://export.arxiv.org/api/query?id_list=${arxivId}`, { retries: 1 });
    const summary = (await res.text()).match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.replace(/\s+/g, " ").trim();
    return summary ? `## Abstract\n\n${summary}\n\n_Full text not available from Hugging Face; open the paper on arXiv for the PDF._` : null;
  } catch {
    return null;
  }
}

type Fresh = Pick<FullTextResponse, "source" | "markdown" | "cached" | "riskScore">;
const inflight = new Map<string, Promise<Fresh | null>>();

async function fetchAndCache(note: VaultNote, arxivId: string, hasRaw: boolean): Promise<Fresh | null> {
  const hf = await fetchHf(arxivId);
  const fetched = hf ?? (await fetchArxivAbstract(arxivId));
  if (!fetched) return null;
  const clean = sanitizeUntrusted(fetched, hf ? "huggingface" : "arxiv");
  let cached = false;
  if (hf && !hasRaw && clean.riskScore < QUARANTINE_RISK) {
    const text = `# ${note.title}

> ${note.url ?? `https://arxiv.org/abs/${arxivId}`} (${note.source}), fetched ${new Date().toISOString()}

## Abstract
${note.summary}

${FULL_MARK}
${clean.cleanText}
`;
    cached = writeRaw(newWikiRun("operator", false), note.slug, text).written;
  }
  return { source: hf ? "huggingface" : "arxiv-abstract", markdown: clean.cleanText, cached, riskScore: clean.riskScore };
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  const { slug } = await params;
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug)) return jsonError(400, "invalid slug");
  const note = getNote(slug);
  if (!note) return jsonError(404, `no note ${slug}`);
  const arxivId = note.arxivId && ARXIV_ID.test(note.arxivId) ? note.arxivId : undefined;
  const arxivUrl = arxivId ? `https://arxiv.org/abs/${arxivId}` : undefined;

  const rawFile = path.join(wikiPaths.raw(), `${slug}.md`);
  const hasRaw = fs.existsSync(rawFile);
  if (hasRaw) {
    const raw = fs.readFileSync(rawFile, "utf8");
    const at = raw.indexOf(FULL_MARK);
    if (at >= 0) {
      const body: FullTextResponse = { slug, source: "cache", markdown: raw.slice(at + FULL_MARK.length).trim(), cached: true, arxivUrl, riskScore: 0 };
      return NextResponse.json(body);
    }
  }
  if (!arxivId) return jsonError(404, "no arXiv id for this note; full text unavailable");

  // One fetch per slug at a time, so concurrent opens don't race on the write-once raw file.
  const pending = inflight.get(slug) ?? fetchAndCache(note, arxivId, hasRaw).finally(() => inflight.delete(slug));
  inflight.set(slug, pending);
  const fresh = await pending;
  if (!fresh) return jsonError(502, "could not fetch the paper from Hugging Face or arXiv");
  return NextResponse.json({ ...fresh, slug, arxivUrl } satisfies FullTextResponse);
}
