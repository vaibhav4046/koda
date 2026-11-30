/** Hacker News via the official Algolia search API (key-less): well-voted technical stories on the user's topics. */
import type { Paper } from "../../types";
import { arxivIdOf, getCachedText, hostOf, sanitizePaper, type FeedHealth } from "./cache";

export const HN_BASE = "https://hn.algolia.com/api/v1/search";
const MIN_POINTS = 50;

export interface HnHit { objectID: string; title?: string | null; url?: string | null; points?: number | null; author?: string | null; created_at?: string; num_comments?: number | null }

export function mapHnHits(hits: HnHit[]): Paper[] {
  return hits.flatMap((h) => {
    const title = h.title?.trim();
    if (!title) return [];
    const discussion = `https://news.ycombinator.com/item?id=${h.objectID}`;
    const url = h.url?.trim() || discussion;
    const host = hostOf(url);
    const paper = sanitizePaper({
      id: `hn:${h.objectID}`,
      title,
      abstract: `${host ? `Article on ${host}. ` : ""}${h.points ?? 0} points and ${h.num_comments ?? 0} comments on Hacker News: ${discussion}`,
      authors: h.author ? [h.author] : [],
      publishedAt: h.created_at ?? new Date().toISOString(),
      tags: ["article", ...(host ? [host] : [])],
      upvotes: h.points ?? 0,
      url,
      source: "article",
      arxivId: arxivIdOf(url),
    }, "hn");
    return paper ? [paper] : [];
  });
}

export async function searchHn(query: string, opts: { limit?: number; signal?: AbortSignal; base?: string } = {}): Promise<{ papers: Paper[]; health: FeedHealth }> {
  const url = `${opts.base ?? HN_BASE}?query=${encodeURIComponent(query)}&tags=story&numericFilters=${encodeURIComponent(`points>${MIN_POINTS}`)}&hitsPerPage=${opts.limit ?? 10}`;
  try {
    const { body, cached } = await getCachedText(url, opts.signal);
    return { papers: mapHnHits((JSON.parse(body) as { hits?: HnHit[] }).hits ?? []), health: cached ? "cached" : "live" };
  } catch (err) {
    if (opts.signal?.aborted) throw err;
    return { papers: [], health: "failed" };
  }
}
