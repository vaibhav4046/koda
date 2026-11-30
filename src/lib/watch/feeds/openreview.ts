/** OpenReview API v2 public notes search (no auth needed for public forum notes; verified 2026-11-30). */
import type { Paper } from "../../types";
import { getCachedText, plainText, sanitizePaper, type FeedHealth } from "./cache";

export const OPENREVIEW_BASE = "https://api2.openreview.net/notes/search";
type Field<T> = { value?: T } | undefined;

interface OrNote {
  id: string;
  forum?: string;
  pdate?: number | null;
  cdate?: number | null;
  content?: { title?: Field<string>; abstract?: Field<string>; authors?: Field<string[]>; keywords?: Field<string[]>; venue?: Field<string> };
}

export function mapOpenReviewNotes(notes: OrNote[]): Paper[] {
  return notes.flatMap((n) => {
    const title = plainText(n.content?.title?.value ?? "");
    if (!title) return [];
    const venue = n.content?.venue?.value;
    const paper = sanitizePaper({
      id: `openreview:${n.forum ?? n.id}`,
      title,
      abstract: plainText(n.content?.abstract?.value ?? ""),
      authors: n.content?.authors?.value ?? [],
      publishedAt: new Date(n.pdate ?? n.cdate ?? Date.now()).toISOString(),
      tags: [...(venue ? [venue.toLowerCase()] : []), ...(n.content?.keywords?.value ?? []).slice(0, 3).map((k) => k.toLowerCase())],
      upvotes: 0,
      url: `https://openreview.net/forum?id=${n.forum ?? n.id}`,
      source: "openreview",
    }, "openreview");
    return paper ? [paper] : [];
  });
}

export async function searchOpenReview(query: string, opts: { limit?: number; signal?: AbortSignal } = {}): Promise<{ papers: Paper[]; health: FeedHealth }> {
  const url = `${OPENREVIEW_BASE}?term=${encodeURIComponent(query)}&type=terms&content=all&source=forum&limit=${opts.limit ?? 10}`;
  try {
    const { body, cached } = await getCachedText(url, opts.signal);
    return { papers: mapOpenReviewNotes((JSON.parse(body) as { notes?: OrNote[] }).notes ?? []), health: cached ? "cached" : "live" };
  } catch (err) {
    if (opts.signal?.aborted) throw err;
    return { papers: [], health: "failed" };
  }
}
