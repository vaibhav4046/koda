/** Search, topic/status filters and sorting shared by the 3D room and the cover grid. */
import type { NoteCard, NoteStatus } from "@/lib/types";
import { shelfOf } from "./layout";

export type StatusFilter = "all" | NoteStatus;
export type SortKey = "newest" | "match";

export interface LibraryFilter {
  query: string;
  topic: string | null;
  status: StatusFilter;
  sort: SortKey;
}

export const EMPTY_FILTER: LibraryFilter = { query: "", topic: null, status: "all", sort: "newest" };

export const isFilterActive = (f: LibraryFilter): boolean => f.query.trim() !== "" || f.topic !== null || f.status !== "all";

export function topicsOf(notes: NoteCard[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const n of notes) counts.set(shelfOf(n), (counts.get(shelfOf(n)) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

const words = (s: string): string[] => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);

/** Query relevance: title hits count double, then tags, authors and summary. 0 = no match. */
export function matchScore(n: NoteCard, query: string): number {
  const q = words(query);
  if (!q.length) return 0;
  const title = new Set(words(n.title));
  const rest = new Set(words(`${n.tags.join(" ")} ${n.authors.join(" ")} ${n.summary}`));
  return q.reduce((s, w) => s + (title.has(w) ? 2 : 0) + (rest.has(w) ? 1 : 0), 0);
}

const time = (iso: string): number => Date.parse(iso) || 0;

export function applyFilter(notes: NoteCard[], f: LibraryFilter): NoteCard[] {
  const hasQuery = f.query.trim() !== "";
  const scored = notes
    .filter((n) => (f.topic === null || shelfOf(n) === f.topic) && (f.status === "all" || n.status === f.status))
    .map((n) => ({ n, score: hasQuery ? matchScore(n, f.query) : n.noveltyDelta }))
    .filter((x) => !hasQuery || x.score > 0);
  const newest = (a: NoteCard, b: NoteCard) => time(b.publishedAt || b.filedAt) - time(a.publishedAt || a.filedAt);
  scored.sort((a, b) => (f.sort === "match" ? b.score - a.score || newest(a.n, b.n) : newest(a.n, b.n)));
  return scored.map((x) => x.n);
}

export function filedToday(notes: NoteCard[], now = new Date()): Set<string> {
  const today = now.toDateString();
  return new Set(notes.filter((n) => n.filedAt && new Date(n.filedAt).toDateString() === today).map((n) => n.slug));
}
