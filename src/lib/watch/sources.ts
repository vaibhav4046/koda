/** Live paper sources (Hugging Face Daily Papers, arXiv, OpenAlex, optional Keenable) with cache + offline snapshot. */
import type { Paper } from "@/lib/types";
import { fetchWithRetry, type RetryInfo } from "./http";
import { dedupeKey } from "./candidates";
import { KEENABLE_BASE, fetchKeenableMarkdown, searchKeenable } from "./keenable";
import snapshotFile from "./snapshot.json";
export type SourceName = "huggingface" | "arxiv" | "openalex";
export type SourceHealth = "live" | "cached" | "failed" | "snapshot" | "off";

export interface FetchCandidatesOptions {
  topic?: string;
  signal?: AbortSignal;
  onRetry?: (info: RetryInfo) => void;
  /** Override endpoints (trap tests). When set, the cache is bypassed. */
  baseUrls?: Partial<Record<SourceName | "keenable", string>>;
  limit?: number;
}

const DEFAULT_URLS: Record<SourceName, string> = {
  huggingface: "https://huggingface.co/api/daily_papers", arxiv: "https://export.arxiv.org/api/query", openalex: "https://api.openalex.org/works",
};
const CACHE_TTL_MS = 15 * 60_000;
const ARXIV_GAP_MS = 3_000;
const MARKDOWN_MAX_CHARS = 12_000;
const CATEGORY_RE = /^[a-z-]+\.[A-Z]{2}$/;
const CATEGORY_TERMS: Record<string, string> = {
  "cs.AI": "artificial intelligence", "cs.CL": "large language models", "cs.LG": "machine learning", "cs.CV": "computer vision", "cs.IR": "information retrieval",
};

interface WatchGlobals { cache: Map<string, { at: number; body: string }>; arxivNextAt: number }
const store = globalThis as typeof globalThis & { __kodaWatch?: WatchGlobals };
const g: WatchGlobals = (store.__kodaWatch ??= { cache: new Map(), arxivNextAt: 0 });

interface Fetched { body: string; cached: boolean }

async function getText(url: string, opts: FetchCandidatesOptions, throttled: boolean): Promise<Fetched> {
  const useCache = !opts.baseUrls;
  const hit = g.cache.get(url);
  if (useCache && hit && Date.now() - hit.at < CACHE_TTL_MS) return { body: hit.body, cached: true };
  if (throttled) await arxivThrottle(opts.signal);
  const res = await fetchWithRetry(url, { signal: opts.signal, onRetry: opts.onRetry });
  const body = await res.text();
  if (useCache) g.cache.set(url, { at: Date.now(), body });
  return { body, cached: false };
}

/** arXiv asks for one request per 3 seconds; reserve a slot module-wide. */
async function arxivThrottle(signal?: AbortSignal): Promise<void> {
  const wait = Math.max(0, g.arxivNextAt - Date.now());
  g.arxivNextAt = Date.now() + wait + ARXIV_GAP_MS;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  signal?.throwIfAborted();
}

const ENTITIES: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&amp;": "&" };
const decode = (s: string): string => s.replace(/&(?:lt|gt|quot|#39|apos|amp);/g, (e) => ENTITIES[e]).replace(/\s+/g, " ").trim();

interface HfItem {
  thumbnail?: string;
  paper?: {
    id?: string;
    title?: string;
    summary?: string;
    publishedAt?: string;
    upvotes?: number;
    ai_keywords?: string[];
    authors?: { name?: string }[];
  };
}

function parseHf(body: string): Paper[] {
  const items = JSON.parse(body) as HfItem[];
  return items.flatMap(({ paper: p, thumbnail }) => {
    if (!p?.id || !p.title) return [];
    return [{
      id: `arxiv:${p.id}`,
      title: decode(p.title),
      abstract: decode(p.summary ?? ""),
      authors: (p.authors ?? []).flatMap((a) => (a.name ? [a.name] : [])),
      publishedAt: p.publishedAt ?? new Date().toISOString(),
      tags: (p.ai_keywords ?? []).slice(0, 4).map((k) => k.toLowerCase()),
      upvotes: p.upvotes ?? 0,
      url: `https://huggingface.co/papers/${p.id}`,
      source: "huggingface" as const,
      thumbnailUrl: thumbnail,
      arxivId: p.id,
    }];
  });
}

function parseArxiv(xml: string): Paper[] {
  return xml.split("<entry>").slice(1).flatMap((entry) => {
    const pick = (tag: string) => entry.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
    const arxivId = pick("id").match(/abs\/([^v\s<]+)/)?.[1];
    const title = decode(pick("title"));
    if (!arxivId || !title) return [];
    return [{
      id: `arxiv:${arxivId}`,
      title,
      abstract: decode(pick("summary")),
      authors: [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)].map((m) => decode(m[1])),
      publishedAt: pick("published") || new Date().toISOString(),
      tags: [...entry.matchAll(/<category term="([^"]+)"/g)].slice(0, 4).map((m) => m[1].toLowerCase()),
      upvotes: 0,
      url: `https://arxiv.org/abs/${arxivId}`,
      source: "arxiv" as const,
      arxivId,
    }];
  });
}

interface OpenAlexWork {
  id: string;
  doi?: string | null;
  title?: string | null;
  publication_date?: string;
  ids?: { arxiv?: string };
  authorships?: { author?: { display_name?: string } }[];
  topics?: { display_name: string }[];
  abstract_inverted_index?: Record<string, number[]> | null;
}

function reconstructAbstract(index: Record<string, number[]> | null | undefined): string {
  if (!index) return "";
  const words: string[] = [];
  for (const [word, positions] of Object.entries(index)) for (const p of positions) words[p] = word;
  return words.filter(Boolean).join(" ");
}

function parseOpenAlex(body: string): Paper[] {
  const { results } = JSON.parse(body) as { results?: OpenAlexWork[] };
  return (results ?? []).flatMap((w) => {
    if (!w.title) return [];
    const arxivId = (w.ids?.arxiv ?? w.doi ?? "").match(/arxiv[./](?:abs\/)?(\d{4}\.\d{4,5})/i)?.[1];
    const doi = w.doi?.replace("https://doi.org/", "");
    return [{
      id: arxivId ? `arxiv:${arxivId}` : `openalex:${w.id.split("/").pop()}`,
      title: decode(w.title),
      abstract: reconstructAbstract(w.abstract_inverted_index),
      authors: (w.authorships ?? []).flatMap((a) => (a.author?.display_name ? [a.author.display_name] : [])),
      publishedAt: w.publication_date ?? new Date().toISOString(),
      tags: (w.topics ?? []).slice(0, 4).map((t) => t.display_name.toLowerCase()),
      // Citation counts of week-old works are ~0, so OpenAlex contributes no velocity signal.
      upvotes: 0,
      url: doi ? `https://doi.org/${doi}` : w.id,
      source: "openalex" as const,
      doi,
      arxivId,
    }];
  });
}

function buildUrls(topic: string | undefined, limit: number, bases: Record<SourceName, string>): Record<SourceName, string> {
  const t = topic?.trim() || "cs.AI";
  const isCategory = CATEGORY_RE.test(t);
  const arxivQuery = isCategory ? `cat:${t}` : `all:"${t}"`;
  const oaSearch = isCategory ? (CATEGORY_TERMS[t] ?? "artificial intelligence") : t;
  const since = new Date(Date.now() - 60 * 86_400_000).toISOString().slice(0, 10);
  return {
    huggingface: `${bases.huggingface}?limit=${limit}`,
    arxiv: `${bases.arxiv}?search_query=${encodeURIComponent(arxivQuery)}&sortBy=submittedDate&sortOrder=descending&max_results=${limit}`,
    openalex: `${bases.openalex}?search=${encodeURIComponent(oaSearch)}&filter=from_publication_date:${since}&per_page=${limit}&select=id,doi,title,publication_date,ids,authorships,topics,abstract_inverted_index`,
  };
}

const PARSERS: Record<SourceName, (body: string) => Paper[]> = { huggingface: parseHf, arxiv: parseArxiv, openalex: parseOpenAlex };
const SOURCES: SourceName[] = ["huggingface", "arxiv", "openalex"];

export function loadSnapshot(): Paper[] {
  const file = snapshotFile as { papers: Paper[] };
  return file.papers.map((p) => ({ ...p, source: "snapshot" }));
}

export async function fetchCandidates(
  opts: FetchCandidatesOptions = {},
): Promise<{ papers: Paper[]; health: Record<string, SourceHealth> }> {
  const urls = buildUrls(opts.topic, opts.limit ?? 20, { ...DEFAULT_URLS, ...opts.baseUrls });
  const keenable = searchKeenable(CATEGORY_TERMS[opts.topic ?? "cs.AI"] ?? opts.topic ?? "artificial intelligence", // hermetic: trap tests pass baseUrls without keenable
    { limit: opts.limit ?? 20, signal: opts.signal, onRetry: opts.onRetry, baseUrl: opts.baseUrls ? opts.baseUrls.keenable : KEENABLE_BASE });
  const settled = await Promise.allSettled(
    SOURCES.map(async (name) => {
      const { body, cached } = await getText(urls[name], opts, name === "arxiv");
      return { papers: PARSERS[name](body), cached };
    }),
  );
  const web = await keenable;
  opts.signal?.throwIfAborted();
  const health: Record<string, SourceHealth> = { keenable: web.health };
  settled.push({ status: "fulfilled", value: { papers: web.papers, cached: web.health === "cached" } });
  const seen = new Set<string>();
  const papers: Paper[] = [];
  settled.forEach((r, i) => {
    if (SOURCES[i]) health[SOURCES[i]] = r.status === "fulfilled" ? (r.value.cached ? "cached" : "live") : "failed";
    if (r.status !== "fulfilled") return;
    for (const p of r.value.papers) {
      const key = dedupeKey(p);
      if (seen.has(key)) continue;
      seen.add(key);
      papers.push(p);
    }
  });
  if (papers.length > 0) return { papers, health };
  return { papers: loadSnapshot(), health: { ...health, snapshot: "snapshot" } };
}

export async function fetchPaperMarkdown(arxivId: string, signal?: AbortSignal): Promise<string | null> {
  if (!/^\d{4}\.\d{4,5}$/.test(arxivId)) return null;
  try {
    const res = await fetchWithRetry(`https://huggingface.co/papers/${arxivId}.md`, { signal, retries: 1 });
    if (res.headers.get("content-type")?.includes("markdown")) return (await res.text()).slice(0, MARKDOWN_MAX_CHARS);
  } catch { /* fall through to Keenable, a no-op without KEENABLE_API_KEY */ }
  return fetchKeenableMarkdown(`https://arxiv.org/abs/${arxivId}`, signal);
}
/** Single-source keyword search (unified /api/search). Shares the 15-min cache and the arXiv 3 s throttle. */
export async function searchSource(name: "arxiv" | "openalex", query: string, opts: { limit?: number; signal?: AbortSignal } = {}): Promise<Paper[]> {
  const urls = buildUrls(query, opts.limit ?? 10, DEFAULT_URLS);
  const { body } = await getText(urls[name], { signal: opts.signal }, name === "arxiv");
  return PARSERS[name](body);
}
