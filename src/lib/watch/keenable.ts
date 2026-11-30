/**
 * Optional Keenable web search (https://docs.keenable.ai, OpenAPI: /api-reference/openapi.json).
 * POST /v1/search and POST /v1/fetch with `X-API-Key`. Off unless KEENABLE_API_KEY is set.
 * Results are kept only from scholarly hosts and pass the injection sanitizer before they become Papers.
 */
import type { Paper } from "../types";
import { QUARANTINE_RISK } from "../safety/policy";
import { sanitizeUntrusted } from "../safety/sanitizer";
import { fetchWithRetry, type RetryInfo } from "./http";

export const KEENABLE_BASE = "https://api.keenable.ai";
export type KeenableHealth = "off" | "live" | "cached" | "failed";

const CACHE_TTL_MS = 15 * 60_000;
const TIMEOUT_MS = 15_000;
const SNIPPET_CHARS = 1_500;
const MARKDOWN_MAX_CHARS = 12_000;
const MAX_RESULTS = 50;
const SCHOLARLY_HOSTS = [
  "arxiv.org", "openreview.net", "aclanthology.org", "proceedings.neurips.cc", "papers.nips.cc", "proceedings.mlr.press",
  "jmlr.org", "ojs.aaai.org", "openaccess.thecvf.com", "dl.acm.org", "ieeexplore.ieee.org", "link.springer.com",
  "nature.com", "science.org", "biorxiv.org", "medrxiv.org", "semanticscholar.org", "huggingface.co",
];

export interface KeenableResult { title: string; url: string; snippet?: string; published_at?: string; acquired_at?: string }
interface SearchResponse { results?: KeenableResult[] }
interface FetchResponse { results?: { url: string; content?: string; error?: { code: string; message: string } }[] }

export interface KeenableSearchOptions { limit: number; signal?: AbortSignal; onRetry?: (info: RetryInfo) => void; baseUrl?: string }

const cache = new Map<string, { at: number; papers: Paper[] }>();

const isScholarly = (url: string): boolean => {
  try {
    const { hostname, pathname } = new URL(url);
    const host = hostname.replace(/^www\./, "");
    if (host === "huggingface.co") return pathname.startsWith("/papers/");
    return SCHOLARLY_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
};

/** Map raw search results to Papers: scholarly hosts only, sanitized, quarantined text dropped. */
export function mapKeenableResults(results: KeenableResult[]): Paper[] {
  return results.flatMap((r) => {
    if (!r.title?.trim() || !isScholarly(r.url)) return [];
    const checked = sanitizeUntrusted(`${r.title.trim()}\n${r.snippet ?? ""}`, "keenable");
    if (checked.riskScore >= QUARANTINE_RISK) return [];
    const [title, ...rest] = checked.cleanText.split("\n");
    const arxivId = /arxiv\.org\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5})/.exec(r.url)?.[1];
    const host = new URL(r.url).hostname.replace(/^www\./, "");
    return [{
      id: arxivId ? `arxiv:${arxivId}` : `keenable:${host}${new URL(r.url).pathname}`,
      title: title.replace(/\s+/g, " ").trim(),
      abstract: rest.join(" ").replace(/\s+/g, " ").trim(),
      authors: [],
      publishedAt: r.published_at ?? r.acquired_at ?? new Date().toISOString(),
      tags: [host],
      upvotes: 0,
      url: r.url,
      source: "keenable" as const,
      arxivId,
    }];
  });
}

const headers = (key: string): Record<string, string> => ({ "X-API-Key": key, "content-type": "application/json", "X-Keenable-Title": "KODA" });

/** Web search for a planner topic, biased to research papers from the last 60 days. */
export async function searchKeenable(topic: string, opts: KeenableSearchOptions): Promise<{ papers: Paper[]; health: KeenableHealth }> {
  const key = process.env.KEENABLE_API_KEY?.trim();
  if (!key || !opts.baseUrl) return { papers: [], health: "off" };
  const query = `${topic} research paper`;
  const hit = cache.get(query);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return { papers: hit.papers, health: "cached" };
  const since = new Date(Date.now() - 60 * 86_400_000).toISOString().slice(0, 10);
  try {
    const res = await fetchWithRetry(`${opts.baseUrl}/v1/search`, {
      method: "POST", headers: headers(key), signal: opts.signal, onRetry: opts.onRetry, timeoutMs: TIMEOUT_MS,
      body: JSON.stringify({ query, max_results: Math.min(MAX_RESULTS, opts.limit * 2), snippet_max_length: SNIPPET_CHARS, published_after: since }),
    });
    const papers = mapKeenableResults(((await res.json()) as SearchResponse).results ?? []).slice(0, opts.limit);
    cache.set(query, { at: Date.now(), papers });
    return { papers, health: "live" };
  } catch (err) {
    if (opts.signal?.aborted) throw err;
    return { papers: [], health: "failed" };
  }
}

/** Read one page as clean markdown via POST /v1/fetch; null when off or unreadable. */
export async function fetchKeenableMarkdown(url: string, signal?: AbortSignal, baseUrl = KEENABLE_BASE): Promise<string | null> {
  const key = process.env.KEENABLE_API_KEY?.trim();
  if (!key) return null;
  try {
    const res = await fetchWithRetry(`${baseUrl}/v1/fetch`, {
      method: "POST", headers: headers(key), signal, retries: 1, timeoutMs: TIMEOUT_MS,
      body: JSON.stringify({ urls: [url], content: { max_chars: MARKDOWN_MAX_CHARS } }),
    });
    const page = ((await res.json()) as FetchResponse).results?.[0];
    return page?.content && !page.error ? sanitizeUntrusted(page.content, "keenable-markdown").cleanText : null;
  } catch {
    return null;
  }
}
