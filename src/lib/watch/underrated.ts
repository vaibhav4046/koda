/**
 * OpenAlex citation shelves (underrated / popular / classic). One OR-query per shelf, 15-min cache, no API key.
 *
 * Underrated score (every input comes from the OpenAlex response or the local taste profile):
 *   score = relevance × quality ÷ (1 + ln(1 + citedBy))
 *   relevance = 0.15 + cosine(paper, taste) + 0.1 per matched practice/taste topic (max 0.3)
 *   quality   = (0.5 + recentShare) × (1 + 0.5·ln(1 + recentCites)) + 0.2·openAccess + 0.2·code + 0.1·venue
 *   recentCites = citations in the current and previous calendar year (counts_by_year); recentShare = recentCites / citedBy
 * The pool is pre-filtered at the API: 3–300 citations (top-cited excluded), published 6 months to 5 years ago.
 */
import type { Paper } from "../types";
import { cosine, termVector, type SparseVec } from "../context/bm25";
import { paperText } from "../context/cognition";
import { fetchWithRetry } from "./http";

export type CitationShelf = "underrated" | "popular" | "classic";

export interface CitedPaper extends Paper {
  citedBy: number;
  recentCites: number;
  sinceYear: number;
  isOpenAccess: boolean;
  hasCode: boolean;
  venue?: string;
}

/** Today's AI practice areas, searched in title + abstract alongside the user's own taste topics. */
export const PRACTICE_TOPICS: Record<string, string[]> = {
  inference: ["speculative decoding", "kv cache", "llm inference", "quantization"],
  serving: ["llm serving", "continuous batching", "paged attention"],
  agents: ["llm agents", "tool use", "agent framework"],
  memory: ["long context", "context compression", "memory augmented"],
  evals: ["llm evaluation", "llm-as-a-judge", "benchmark contamination"],
  retrieval: ["retrieval-augmented generation", "dense retrieval", "reranking"],
};

const BASE = "https://api.openalex.org/works";
const CACHE_TTL_MS = 15 * 60_000;
const DAY = 86_400_000;
const PER_PAGE: Record<CitationShelf, number> = { underrated: 50, popular: 30, classic: 30 };
const SELECT = "id,doi,title,publication_date,ids,authorships,topics,abstract_inverted_index,cited_by_count,counts_by_year,primary_location,open_access";
const CODE_RE = /github\.com|code (?:is |are )?(?:publicly )?available|open-source(?:d)? (?:code|implementation)|release (?:our|the) code/i;

interface Cached { at: number; papers: CitedPaper[] }
const store = globalThis as typeof globalThis & { __kodaCited?: Map<string, Cached> };
const cache: Map<string, Cached> = (store.__kodaCited ??= new Map());

interface OaWork {
  id: string;
  doi?: string | null;
  title?: string | null;
  publication_date?: string;
  ids?: { arxiv?: string };
  authorships?: { author?: { display_name?: string } }[];
  topics?: { display_name: string }[];
  abstract_inverted_index?: Record<string, number[]> | null;
  cited_by_count?: number;
  counts_by_year?: { year: number; cited_by_count: number }[];
  primary_location?: { source?: { display_name?: string } | null } | null;
  open_access?: { is_oa?: boolean };
}

function abstractOf(index: OaWork["abstract_inverted_index"]): string {
  if (!index) return "";
  const words: string[] = [];
  for (const [w, positions] of Object.entries(index)) for (const p of positions) words[p] = w;
  return words.filter(Boolean).join(" ");
}

export function parseWorks(body: string, now = new Date()): CitedPaper[] {
  const sinceYear = now.getUTCFullYear() - 1;
  const { results } = JSON.parse(body) as { results?: OaWork[] };
  return (results ?? []).flatMap((w) => {
    if (!w.title) return [];
    const arxivId = (w.ids?.arxiv ?? w.doi ?? "").match(/arxiv[./](?:abs\/)?(\d{4}\.\d{4,5})/i)?.[1];
    const doi = w.doi?.replace("https://doi.org/", "");
    const abstract = abstractOf(w.abstract_inverted_index);
    return [{
      id: arxivId ? `arxiv:${arxivId}` : `openalex:${w.id.split("/").pop()}`,
      title: w.title.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
      abstract,
      authors: (w.authorships ?? []).flatMap((a) => (a.author?.display_name ? [a.author.display_name] : [])),
      publishedAt: w.publication_date ?? "",
      tags: (w.topics ?? []).slice(0, 4).map((t) => t.display_name.toLowerCase()),
      upvotes: 0,
      url: doi ? `https://doi.org/${doi}` : w.id,
      source: "openalex" as const,
      doi,
      arxivId,
      citedBy: w.cited_by_count ?? 0,
      recentCites: (w.counts_by_year ?? []).filter((c) => c.year >= sinceYear).reduce((s, c) => s + c.cited_by_count, 0),
      sinceYear,
      isOpenAccess: Boolean(w.open_access?.is_oa),
      hasCode: CODE_RE.test(abstract),
      venue: w.primary_location?.source?.display_name ?? undefined,
    }];
  });
}

const isoDaysAgo = (days: number, now: number) => new Date(now - days * DAY).toISOString().slice(0, 10);

/** Search phrases: practice topics plus the user's top taste topics (OpenAlex ORs them with "|"). */
/** Taste tokens too generic to search or to show as "your interest" (they come from note boilerplate). */
const GENERIC = new Set("key new paper papers model models method methods data results using based approach work study learning".split(" "));
const usefulTopics = (topics: string[]) => topics.filter((t) => t.length > 3 && !GENERIC.has(t) && /^[a-z0-9 -]+$/.test(t));

export function searchTerms(tasteTopics: string[]): string[] {
  const practice = Object.values(PRACTICE_TOPICS).flat();
  const taste = usefulTopics(tasteTopics).slice(0, 6);
  return [...new Set([...taste, ...practice])];
}

export function shelfUrl(shelf: CitationShelf, terms: string[], now = Date.now()): string {
  const search = `title_and_abstract.search:${terms.map((t) => t.replace(/[|,:]/g, " ")).join("|")}`;
  const field = "primary_topic.field.id:17"; // Computer Science: wide net for niche systems papers
  const ai = "primary_topic.subfield.id:1702"; // Artificial Intelligence: keeps popular/classic on-topic
  const filter: Record<CitationShelf, string> = {
    underrated: `${search},${field},cited_by_count:3-300,from_publication_date:${isoDaysAgo(5 * 365, now)},to_publication_date:${isoDaysAgo(182, now)}`,
    popular: `${search},${ai},from_publication_date:${isoDaysAgo(2 * 365, now)}`,
    classic: `${search},${ai},to_publication_date:${isoDaysAgo(5 * 365, now)}`,
  };
  const sort = shelf === "underrated" ? "" : "&sort=cited_by_count:desc";
  return `${BASE}?filter=${encodeURIComponent(filter[shelf])}${sort}&per_page=${PER_PAGE[shelf]}&select=${SELECT}`;
}

export interface ShelfFetch { papers: CitedPaper[]; health: "live" | "cached" | "failed" }

export async function fetchCitationShelf(shelf: CitationShelf, tasteTopics: string[], signal?: AbortSignal): Promise<ShelfFetch> {
  const url = shelfUrl(shelf, searchTerms(tasteTopics));
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return { papers: hit.papers, health: "cached" };
  try {
    const res = await fetchWithRetry(url, { signal, timeoutMs: 12_000, retries: 1 });
    const papers = parseWorks(await res.text());
    cache.set(url, { at: Date.now(), papers });
    return { papers, health: "live" };
  } catch {
    signal?.throwIfAborted();
    return hit ? { papers: hit.papers, health: "cached" } : { papers: [], health: "failed" };
  }
}

/** Practice areas and taste topics that literally appear in the paper's title/abstract/tags. */
export function matchedTopics(p: Paper, tasteTopics: string[]): { taste: string[]; practice: string[] } {
  const text = `${p.title} ${p.abstract} ${p.tags.join(" ")}`.toLowerCase();
  const taste = usefulTopics(tasteTopics).filter((t) => new RegExp(`\\b${t}\\b`).test(text));
  const practice = Object.entries(PRACTICE_TOPICS).filter(([, phrases]) => phrases.some((ph) => text.includes(ph))).map(([k]) => k);
  return { taste, practice };
}

export function underratedScore(p: CitedPaper, taste: SparseVec, tasteTopics: string[]): number {
  const m = matchedTopics(p, tasteTopics);
  const relevance = 0.15 + Math.max(0, cosine(termVector(paperText(p)), taste)) + Math.min(0.3, 0.1 * (m.taste.length + m.practice.length));
  const recentShare = p.citedBy > 0 ? Math.min(1, p.recentCites / p.citedBy) : 0;
  const quality = (0.5 + recentShare) * (1 + 0.5 * Math.log1p(p.recentCites)) + (p.isOpenAccess ? 0.2 : 0) + (p.hasCode ? 0.2 : 0) + (p.venue ? 0.1 : 0);
  return (relevance * quality) / (1 + Math.log1p(p.citedBy));
}

/** e.g. "cited 14× — 9 since 2025; matches your 'inference' interest". */
export function underratedReason(p: CitedPaper, tasteTopics: string[]): string {
  const m = matchedTopics(p, tasteTopics);
  const cites = `cited ${p.citedBy}× — ${p.recentCites} since ${p.sinceYear}`;
  if (m.taste[0]) return `${cites}; matches your '${m.taste[0]}' interest`;
  if (m.practice[0]) return `${cites}; core to today's '${m.practice[0]}' practice`;
  return cites;
}

export const isAtLeastMonthsOld = (p: Paper, months: number, now = Date.now()): boolean =>
  now - (Date.parse(p.publishedAt) || now) >= months * 30.4 * DAY;
