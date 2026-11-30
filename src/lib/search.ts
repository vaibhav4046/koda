/**
 * Unified live search: fans out to arXiv, OpenAlex, Hacker News, OpenReview, the curated blogs, Keenable (if keyed)
 * and the local vault (read-only BM25 funnel) under one time budget, then ranks the merged pool with the taste ranker.
 */
import type { Paper, RankedPaper, VaultNote } from "./types";
import { loadProfile } from "./context/cognition";
import { tokenize } from "./context/bm25";
import { noteToDoc, runFunnel } from "./context/funnel";
import { listNotes } from "./vault/obsidian";
import { hostOf } from "./watch/feeds/cache";
import { searchHn } from "./watch/feeds/hn";
import { searchOpenReview } from "./watch/feeds/openreview";
import { fetchBlogs } from "./watch/feeds/rss";
import { KEENABLE_BASE, searchKeenable } from "./watch/keenable";
import { rankPapers } from "./watch/recommender";
import { searchSource } from "./watch/sources";

export type SearchStatus = "ok" | "failed" | "timeout" | "off";
export interface SourceReport { status: SearchStatus; ms: number; count: number }
export type SearchResult = RankedPaper & { reason: string };
export interface SearchResponse { query: string; vault: SearchResult[]; results: SearchResult[]; sources: Record<string, SourceReport>; tookMs: number }

/** Returns null when the source is switched off (e.g. no API key). Throwing marks it failed. */
export type Searcher = (q: string, signal: AbortSignal) => Promise<Paper[] | null>;

const BUDGET_MS = 4_000;
const LIMIT = 10;
const SHOWN = 30;
const VAULT_SHOWN = 6;

const failOn = <T extends { health: string; papers: Paper[] }>(r: T, name: string): Paper[] => {
  if (r.health === "failed") throw new Error(`${name} failed`);
  return r.papers;
};

export const DEFAULT_SEARCHERS: Record<string, Searcher> = {
  arxiv: (q, signal) => searchSource("arxiv", q, { limit: LIMIT, signal }),
  openalex: (q, signal) => searchSource("openalex", q, { limit: LIMIT, signal }),
  hn: async (q, signal) => failOn(await searchHn(q, { limit: LIMIT, signal }), "hn"),
  openreview: async (q, signal) => failOn(await searchOpenReview(q, { limit: LIMIT, signal }), "openreview"),
  blogs: async (q, signal) => {
    const terms = tokenize(q);
    const hay = (p: Paper) => new Set(tokenize(`${p.title} ${p.abstract}`));
    return failOn(await fetchBlogs(signal), "blogs").filter((p) => { const h = hay(p); return terms.every((t) => h.has(t)); });
  },
  keenable: async (q, signal) => {
    const r = await searchKeenable(q, { limit: LIMIT, signal, baseUrl: KEENABLE_BASE });
    return r.health === "off" ? null : failOn(r, "keenable");
  },
};

class Timeout extends Error {}

async function timed(name: string, run: Searcher, q: string, outer: AbortSignal | undefined, budgetMs: number): Promise<{ name: string; papers: Paper[]; report: SourceReport }> {
  const started = performance.now();
  const signal = outer ? AbortSignal.any([outer, AbortSignal.timeout(budgetMs)]) : AbortSignal.timeout(budgetMs);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Timeout()), budgetMs); });
  const ms = () => Math.round(performance.now() - started);
  try {
    const papers = await Promise.race([run(q, signal), deadline]);
    return { name, papers: papers ?? [], report: { status: papers === null ? "off" : "ok", ms: ms(), count: papers?.length ?? 0 } };
  } catch (err) {
    return { name, papers: [], report: { status: err instanceof Timeout || signal.aborted ? "timeout" : "failed", ms: ms(), count: 0 } };
  } finally {
    clearTimeout(timer);
  }
}

export function sourceLabel(p: Paper): string {
  switch (p.source) {
    case "blog": return `Blog · ${p.authors[0] ?? hostOf(p.url)}`;
    case "article": return `Hacker News · ${p.upvotes} points · ${hostOf(p.url)}`;
    case "openreview": return `OpenReview${p.tags[0] ? ` · ${p.tags[0]}` : ""}`;
    case "keenable": return `Web · ${hostOf(p.url)}`;
    case "openalex": return "OpenAlex";
    case "arxiv": return "arXiv";
    default: return p.source;
  }
}

/** Dev-server HMR can leave an older-shaped index state on globalThis (no `lru`); drop it so the funnel rebuilds. */
function healStaleIndex(): void {
  const g = globalThis as typeof globalThis & { __kodaIndex?: { lru?: unknown; docs?: unknown } };
  if (g.__kodaIndex && !(g.__kodaIndex.lru instanceof Map && g.__kodaIndex.docs instanceof Map)) g.__kodaIndex = undefined;
}

function searchVault(q: string, notes: VaultNote[]): SearchResult[] {
  healStaleIndex();
  const { pack } = runFunnel(q, notes.map(noteToDoc), { graphExpand: false });
  const best = new Map<string, number>();
  for (const c of pack) if (c.score > 0.01) best.set(c.slug, Math.max(best.get(c.slug) ?? 0, c.score));
  const max = Math.max(1e-9, ...best.values());
  return [...best.entries()].sort((a, b) => b[1] - a[1]).slice(0, VAULT_SHOWN).flatMap(([slug, score]) => {
    const n = notes.find((x) => x.slug === slug);
    if (!n) return [];
    return [{
      id: n.arxivId ? `arxiv:${n.arxivId}` : `vault:${n.slug}`, title: n.title, abstract: n.summary, authors: n.authors, publishedAt: n.publishedAt,
      tags: n.tags, upvotes: 0, url: n.url ?? "", source: n.source, doi: n.doi, arxivId: n.arxivId,
      matchScore: Number((score / max).toFixed(3)), isExploration: false, breakdown: { affinity: 0, repulsion: 0, freshness: 0, velocity: 0 },
      retriever: ["vault"], reason: "In your vault",
    }];
  });
}

export async function runSearch(query: string, opts: { signal?: AbortSignal; searchers?: Record<string, Searcher>; budgetMs?: number } = {}): Promise<SearchResponse> {
  const started = performance.now();
  const budget = opts.budgetMs ?? BUDGET_MS;
  const notes = listNotes();
  const vaultStart = performance.now();
  const vault = searchVault(query, notes);
  const vaultMs = Math.round(performance.now() - vaultStart);
  const settled = await Promise.all(Object.entries(opts.searchers ?? DEFAULT_SEARCHERS).map(([name, run]) => timed(name, run, query, opts.signal, budget)));
  const sources: Record<string, SourceReport> = { vault: { status: "ok", ms: vaultMs, count: vault.length } };
  for (const s of settled) sources[s.name] = s.report;
  const ranked = rankPapers(settled.flatMap((s) => s.papers), loadProfile(), notes, { topic: query, interestTopics: [query], k: SHOWN, webShare: 1, webCap: SHOWN });
  return {
    query, vault, sources,
    results: ranked.papers.map((p) => ({ ...p, reason: sourceLabel(p) })),
    tookMs: Math.round(performance.now() - started),
  };
}
