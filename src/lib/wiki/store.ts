/**
 * Wiki storage: the compiled layer of the vault (vault/wiki/**, index.md, log.md) and the immutable raw layer (vault/raw/).
 * Every write here goes through the policy gate and the audit chain.
 */
import fs from "node:fs";
import path from "node:path";
import { ensureDir, p, readText, writeText } from "../fsio";
import { appendAudit } from "../safety/audit";
import { evaluateAction } from "../safety/policy";
import { parseFrontmatter, type Frontmatter } from "../vault/frontmatter";
import { getNote } from "../vault/obsidian";

export const wikiPaths = {
  raw: () => p("vault", "raw"),
  concepts: () => p("vault", "wiki", "concepts"),
  answers: () => p("vault", "wiki", "answers"),
  index: () => p("vault", "index.md"),
  log: () => p("vault", "log.md"),
  schema: () => p("vault", "SCHEMA.md"),
  lint: () => p(".koda", "wiki-lint.json"),
};

/** One unit of wiki work (a daemon run, an API call, one backfilled source): owns the write counter for the per-run cap. */
export interface WikiRun {
  actor: string;
  writes: number;
  llmCalls: number;
  useLlm: boolean;
  signal?: AbortSignal;
}

export const newWikiRun = (actor: string, useLlm = true, signal?: AbortSignal): WikiRun => ({ actor, writes: 0, llmCalls: 0, useLlm, signal });

export const today = (): string => new Date().toISOString().slice(0, 10);
const rel = (file: string): string => path.relative(p("vault"), file).replace(/\\/g, "/");

/** Atomic replace; on Windows a reader (dev server, Obsidian) holding the file makes rename fail, so fall back to an in-place write. */
function replaceFile(file: string, text: string): void {
  try {
    writeText(file, text);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "EPERM" && code !== "EBUSY") throw err;
    for (const f of fs.readdirSync(path.dirname(file))) if (f.startsWith(`${path.basename(file)}.`) && f.endsWith(".tmp")) fs.rmSync(path.join(path.dirname(file), f), { force: true });
    fs.writeFileSync(file, text, "utf8");
  }
}

/** Policy-gated, audited write of one wiki page. Returns false (and audits the BLOCK) when the gate refuses. */
export function wikiWrite(run: WikiRun, file: string, text: string, mode: "replace" | "append" = "replace"): boolean {
  const target = rel(file);
  const decision = evaluateAction({ action: "wiki_write", actor: run.actor, target, wikiWrites: run.writes });
  appendAudit({ actor: run.actor, action: "wiki_write", target, decision: decision.verdict, reason: decision.reason, input: text });
  if (decision.verdict !== "ALLOW") return false;
  if (mode === "append") {
    ensureDir(path.dirname(file));
    fs.appendFileSync(file, text, "utf8");
  } else replaceFile(file, text);
  run.writes++;
  return true;
}

/** Raw sources are write-once: a second write for the same slug is BLOCKed by policy ("raw_overwrite"). */
export function writeRaw(run: WikiRun, slug: string, text: string): { written: boolean; reason: string } {
  const file = path.join(wikiPaths.raw(), `${slug}.md`);
  if (!fs.existsSync(file)) {
    const ok = wikiWrite(run, file, text);
    return { written: ok, reason: ok ? "raw source stored" : "wiki write refused by policy" };
  }
  const decision = evaluateAction({ action: "raw_overwrite", actor: run.actor, target: rel(file) });
  appendAudit({ actor: run.actor, action: "raw_overwrite", target: rel(file), decision: decision.verdict, reason: decision.reason, input: text });
  return { written: false, reason: decision.reason };
}

/** log.md is append-only; every entry starts `## [YYYY-MM-DD] op | title`. */
export function appendLog(run: WikiRun, op: "ingest" | "query" | "lint", title: string, lines: string[] = []): boolean {
  const file = wikiPaths.log();
  const header = fs.existsSync(file) ? "" : "# KODA wiki log\n\nAppend-only. Newest at the bottom.\n\n";
  const entry = `## [${today()}] ${op} | ${title.replace(/\s+/g, " ").trim()}\n${lines.map((l) => `- ${l}`).join("\n")}${lines.length ? "\n" : ""}\n`;
  return wikiWrite(run, file, header + entry, "append");
}

export interface LogEntry { date: string; op: string; title: string; lines: string[] }

export function readLog(limit = 30): LogEntry[] {
  const text = readText(wikiPaths.log()) ?? "";
  const entries: LogEntry[] = [];
  for (const block of text.split(/^(?=## \[)/m)) {
    const m = /^## \[(\d{4}-\d{2}-\d{2})\] (\w+) \| (.+)$/m.exec(block);
    if (!m) continue;
    const lines = block.split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
    entries.push({ date: m[1], op: m[2], title: m[3].trim(), lines });
  }
  return entries.slice(-limit);
}

/** Markdown body split by `## ` headings (the preamble lives under ""). */
export function sectionsOf(body: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const part of body.split(/^(?=## )/m)) {
    const m = /^## (.+)\n?/.exec(part);
    out.set(m ? m[1].trim() : "", (m ? part.slice(m[0].length) : part).trim());
  }
  return out;
}

export const bulletLines = (section: string | undefined): string[] =>
  (section ?? "").split("\n").map((l) => l.trim()).filter((l) => l.startsWith("- ")).map((l) => l.slice(2));

export interface WikiPage { slug: string; data: Frontmatter; body: string }

export function readPage(dir: string, slug: string): WikiPage | null {
  const text = readText(path.join(dir, `${slug}.md`));
  return text === null ? null : { slug, ...parseFrontmatter(text) };
}

export function listPages(dir: string): WikiPage[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => readPage(dir, f.slice(0, -3))).filter((x): x is WikiPage => x !== null);
}

export const linkSlugs = (v: unknown): string[] =>
  (Array.isArray(v) ? v : []).map((s) => String(s).replace(/^\[\[|\]\]$/g, "").trim()).filter(Boolean);

export type WikiPageKind = "concept" | "answer" | "source" | "index" | "log" | "schema";
export interface WikiPageView { slug: string; kind: WikiPageKind; markdown: string; data: Frontmatter }

const SPECIAL: Record<string, [WikiPageKind, () => string]> = {
  index: ["index", wikiPaths.index], log: ["log", wikiPaths.log], schema: ["schema", wikiPaths.schema],
};

/** Any page by slug: special pages, then concept, answer, source-summary note. A `concept-` prefix (citation ids) is accepted. */
export function wikiPage(slug: string): WikiPageView | null {
  const special = SPECIAL[slug.toLowerCase()];
  if (special) {
    const text = readText(special[1]());
    return text === null ? null : { slug, kind: special[0], markdown: text, data: {} };
  }
  const bare = slug.replace(/^concept-/, "");
  for (const [kind, dir] of [["concept", wikiPaths.concepts()], ["answer", wikiPaths.answers()]] as const) {
    const page = readPage(dir, kind === "concept" ? bare : slug);
    if (page) return { slug: page.slug, kind, markdown: page.body, data: page.data };
  }
  const note = getNote(slug);
  return note ? { slug, kind: "source", markdown: note.body, data: { title: note.title, summary: note.summary, tags: note.tags } } : null;
}
