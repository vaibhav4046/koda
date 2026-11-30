/** Pure helpers for the scroll feed: shelf interleave order, "what you learn" bullets, the cover's key number. */
import type { Shelf } from "@/lib/watch/shelves";

/** One cycle of the feed: 2 for-you, then one of each spectrum shelf. */
export const CYCLE: Shelf[] = ["for-you", "for-you", "underrated", "new", "popular", "classic"];

export const SHELF_LABEL: Record<Shelf, string> = {
  "for-you": "For you",
  underrated: "Underrated gem",
  new: "New",
  popular: "Popular",
  classic: "Classic",
  blogs: "Blogs & articles",
};

/**
 * Takes `count` items following CYCLE, starting at cycle step `step`, skipping ids already in `seen`
 * and shelves whose queue is empty. Returns the picks plus the next step and the remaining queues; inputs are not mutated.
 */
export function interleave<T extends { id: string }>(
  queues: Partial<Record<Shelf, T[]>>,
  count: number,
  seen: ReadonlySet<string> = new Set(),
  step = 0,
): { items: (T & { slot: Shelf })[]; step: number; queues: Partial<Record<Shelf, T[]>> } {
  const rest: Partial<Record<Shelf, T[]>> = Object.fromEntries(Object.entries(queues).map(([k, v]) => [k, [...(v ?? [])]]));
  const taken = new Set(seen);
  const items: (T & { slot: Shelf })[] = [];
  let misses = 0;
  while (items.length < count && misses < CYCLE.length) {
    const shelf = CYCLE[step % CYCLE.length];
    step++;
    const queue = rest[shelf] ?? [];
    while (queue.length && taken.has(queue[0].id)) queue.shift();
    const next = queue.shift();
    if (!next) {
      misses++;
      continue;
    }
    misses = 0;
    taken.add(next.id);
    items.push({ ...next, slot: shelf });
  }
  return { items, step, queues: rest };
}

const CUE = /\b(we (propose|introduce|present|show|find|demonstrate)|outperform|improv|reduc|faster|speedup|achiev|enabl|without|key|result)/i;
const NUMBER = /\d+(\.\d+)?\s?(%|×|x\b|times)/i;

/** Up to 3 abstract sentences, picked deterministically (claims, numbers, cue words), kept in reading order. */
export function learnBullets(abstract: string, summary?: string[]): string[] {
  if (summary?.length) return summary.slice(0, 3);
  const sentences = abstract
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30);
  const scored = sentences.map((s, i) => ({ s, i, score: (NUMBER.test(s) ? 2 : 0) + (CUE.test(s) ? 1 : 0) + (i === 0 ? 0.5 : 0) }));
  return scored
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map(({ s }) => (s.length > 180 ? `${s.slice(0, 177).replace(/\s+\S*$/, "")}…` : s));
}

/** The first "2.3×" / "45%" style figure in the abstract, or the citation count; undefined if neither exists. */
export function keyNumber(abstract: string, citedBy?: number): { value: string; label: string } | undefined {
  const m = abstract.match(/(\d+(?:\.\d+)?)\s?(%|×|x\b)/i);
  if (m) return { value: `${m[1]}${m[2] === "%" ? "%" : "×"}`, label: "from the abstract" };
  if (citedBy !== undefined && citedBy > 0) return { value: citedBy.toLocaleString("en-US"), label: "citations" };
  return undefined;
}
