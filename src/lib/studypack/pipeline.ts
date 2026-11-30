/** Study pack: any link -> traced agent steps -> notebook + papers + a cited 5-minute reading pack. */
import { complete } from "../llm";
import { createNotebook } from "../notebooks";
import { ingestPaper, gateWrite } from "../ingest";
import { runSearch, DEFAULT_SEARCHERS, type SearchResult } from "../search";
import { appendAudit } from "../safety/audit";
import { sanitizeUntrusted } from "../safety/sanitizer";
import { newRunId, Tracer } from "../trace";
import type { AgentName, Paper, PaperSource } from "../types";
import { listNotes, noteExists, slugify, writeNote, type NewNote } from "../vault/obsidian";
import { classifyLink, extractReferencesByKeyword, normTitle, type LinkKind, type Reference } from "./classify";
import { composePack, type PackPaper } from "./compose";
import { resolveSource, type ResolvedSource } from "./resolve";

export interface PackStep { agent: AgentName; title: string; detail: string; ms: number }
export interface PackResult { notebookId: string; notebookTitle: string; emoji: string; packBody: string; packSlug: string; papers: PackPaper[]; steps: PackStep[]; tookMs: number; runId: string; slugs: string[] }

const TOTAL_MS = 90_000;
const MAX_REFS = 5;
const SOURCE_OF: Record<LinkKind, PaperSource> = { youtube: "youtube", arxiv: "arxiv", doi: "openalex", blog: "article" };
const within = (overall: AbortSignal, ms: number): AbortSignal => AbortSignal.any([overall, AbortSignal.timeout(ms)]);

async function llmReferences(src: ResolvedSource, signal: AbortSignal): Promise<Reference[] | null> {
  const res = await complete([
    { role: "system", content: 'You list the foundational research papers a lecture or article builds on or cites. Reply JSON only: {"references":[{"title":"exact paper title","why":"one short clause"}]} with at most 5 items, real published papers only, most foundational first.' },
    { role: "user", content: `Title: ${src.title}\nBy: ${src.author}\n\n${src.description.slice(0, 8_000)}` },
  ], { quality: "fast", json: true, signal, maxTokens: 500, temperature: 0 }).catch(() => null);
  if (!res) return null;
  try {
    const parsed = JSON.parse(res.text.slice(res.text.indexOf("{"), res.text.lastIndexOf("}") + 1)) as { references?: Reference[] };
    const refs = (parsed.references ?? []).filter((r) => typeof r.title === "string" && r.title.length > 3).slice(0, MAX_REFS);
    return refs.length ? refs.map((r) => ({ title: r.title, why: typeof r.why === "string" ? r.why : "cited by the source" })) : null;
  } catch {
    return null;
  }
}

/** Exact (normalised) title match first; else a result whose title contains the reference title. */
async function findPaper(ref: Reference, signal: AbortSignal): Promise<Paper | null> {
  const searchers = { arxiv: DEFAULT_SEARCHERS.arxiv, openalex: DEFAULT_SEARCHERS.openalex };
  const res = await runSearch(ref.title, { signal, searchers, budgetMs: 8_000 }).catch(() => null);
  const pool: SearchResult[] = res?.results ?? [];
  const want = normTitle(ref.title);
  const pick = pool.find((p) => normTitle(p.title) === want) ?? pool.find((p) => {
    // Allow only a short label prefix such as "GPT-3: <title>"; longer prefixes are different papers.
    const n = normTitle(p.title);
    return n.endsWith(` ${want}`) && n.length - want.length <= 7;
  });
  return pick ?? null;
}

function sourceNote(src: ResolvedSource, url: string, kind: LinkKind): NewNote {
  const now = new Date().toISOString();
  return {
    slug: slugify(src.title), title: src.title, authors: [src.author], publishedAt: now.slice(0, 10), source: SOURCE_OF[kind], tags: ["study-pack", kind], status: "unread",
    validFrom: now.slice(0, 10), validUntil: null, noveltyDelta: 1, filedAt: now, summary: src.description.slice(0, 200) || src.title,
    body: `# ${src.title}\n\nSource: ${url}\nBy: ${src.author}\n\n${src.description.slice(0, 4_000)}\n`,
  };
}

/** Writes a note through the policy gate; returns the slug that now exists, or null if blocked. */
function fileNote(note: NewNote, actor: AgentName, risk: number): string | null {
  if (noteExists(note.slug)) return note.slug;
  if (gateWrite(note, actor, risk)) return null;
  writeNote(note);
  appendAudit({ actor, action: "write_note", target: note.slug, decision: "ALLOW", reason: "study pack", input: note.body });
  return note.slug;
}

export async function runStudyPack(link: string, transcript: string, onStep: (s: PackStep) => void): Promise<PackResult> {
  const started = performance.now();
  const overall = AbortSignal.timeout(TOTAL_MS);
  const tracer = new Tracer(newRunId());
  const steps: PackStep[] = [];
  let t = performance.now();
  const step = (agent: AgentName, title: string, detail: string) => {
    const s = { agent, title, detail, ms: Math.round(performance.now() - t) };
    t = performance.now();
    steps.push(s);
    tracer.emit(agent, "step", `${title}: ${detail}`, { studyPack: true, ms: s.ms });
    onStep(s);
  };
  tracer.emit("planner", "run_start", "study pack", { link });

  const c = classifyLink(link);
  if (!c) throw new Error("That does not look like a link, DOI or arXiv id.");
  step("planner", "Read link", `${c.kind} link: ${c.url}`);

  let src: ResolvedSource;
  try {
    src = await resolveSource(c, transcript, within(overall, 15_000));
  } catch {
    src = { title: c.kind === "youtube" ? `YouTube video ${c.id}` : c.url, author: "unknown", description: transcript.slice(0, 6_000), via: ["link only (fetch failed)"] };
  }
  step("librarian", "Retrieve the source", `"${src.title}" by ${src.author} via ${src.via.join(" + ")}`);

  const context = `${src.title}\n${src.description}`;
  const llm = await llmReferences(src, within(overall, 15_000));
  const refs = llm ?? extractReferencesByKeyword(context, MAX_REFS);
  step("scout", "Find the papers it builds on", `${refs.length} candidates (${llm ? "LLM" : "keyword fallback"}): ${refs.map((r) => r.title).join("; ")}`);

  const notes = listNotes();
  const inVault = new Map(notes.map((n) => [normTitle(n.title), n.slug]));
  const found = await Promise.all(refs.map(async (r) => ({ ref: r, have: inVault.get(normTitle(r.title)), paper: inVault.has(normTitle(r.title)) ? null : await findPaper(r, within(overall, 20_000)) })));
  step("scout", "Resolve on arXiv / OpenAlex", `${found.filter((f) => f.have || f.paper).length}/${refs.length} matched by exact title`);

  const safe = found.filter((f) => !f.paper || sanitizeUntrusted(`${f.paper.title}\n${f.paper.abstract}`, f.paper.source).riskScore < 0.8);
  step("sentry", "Sanitize", `${safe.length} clean, ${found.length - safe.length} dropped`);

  const had = safe.filter((f) => f.have);
  step("curator", "Check your library", had.length ? `already in your library: ${had.map((f) => `[[${f.have}]]`).join(", ")}` : "none of these are in your library yet");

  const sourceSlug = fileNote(sourceNote(src, c.url, c.kind), "scribe", 0);
  const filed = await Promise.all(safe.map(async (f): Promise<PackPaper | null> => {
    if (f.have) return { slug: f.have, title: f.ref.title, why: f.ref.why, abstract: notes.find((n) => n.slug === f.have)?.summary ?? "", alreadyHad: true };
    if (!f.paper) return null;
    const r = await ingestPaper(f.paper, "scribe", "", within(overall, 25_000)).catch(() => null);
    const slug = r?.status === "filed" || r?.status === "pending_approval" ? r.slug : null;
    return slug ? { slug, title: f.paper.title, why: f.ref.why, abstract: f.paper.abstract, alreadyHad: r?.status === "pending_approval" } : null;
  }));
  const papers = filed.filter((p): p is PackPaper => p !== null);
  step("scribe", "File new papers", `${papers.filter((p) => !p.alreadyHad).length} filed (policy-gated, audited)${sourceSlug ? ` + source note [[${sourceSlug}]]` : ""}`);

  const body = composePack({ sourceTitle: src.title, sourceUrl: c.url, sourceSlug, description: src.description, papers }, noteExists);
  const base = `reading-pack-${slugify(src.title)}`.slice(0, 80);
  const packSlug = noteExists(base) ? `${base}-${Date.now().toString(36)}` : base;
  const now = new Date().toISOString();
  const pack = fileNote({ slug: packSlug, title: `Reading pack: ${src.title}`, authors: ["KODA"], publishedAt: now.slice(0, 10), source: "upload", tags: ["study-pack", "reading-pack"], status: "unread", validFrom: now.slice(0, 10), validUntil: null, noveltyDelta: 1, filedAt: now, summary: `5-minute reading pack for ${src.title}`, body }, "briefer", 0);
  const slugs = [sourceSlug, ...papers.map((p) => p.slug), pack].filter((s): s is string => !!s);
  const nb = createNotebook({ title: src.title.slice(0, 80), slugs });
  const tookMs = Math.round(performance.now() - started);
  step("briefer", "Build the 5-minute reading pack", `notebook "${nb.title}" with ${slugs.length} notes, done in ${(tookMs / 1000).toFixed(1)} s`);
  tracer.emit("briefer", "run_end", "study pack done", { tookMs, packSlug });
  return { notebookId: nb.id, notebookTitle: nb.title, emoji: nb.emoji, packBody: body, packSlug: pack ?? packSlug, papers, steps, tookMs, runId: tracer.runId, slugs };
}
