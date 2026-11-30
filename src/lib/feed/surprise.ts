/**
 * Variable reward, honestly: every 5–7 cards one surprise drawn at random from real material only
 * (an underrated gem, a paper that bridges two vault notes by a real shared tag, a recall of a past like).
 */
import type { LikedRef } from "./loop";

export interface NoteRef { slug: string; title: string; tags: readonly string[]; links: readonly string[] }
export interface PaperRef { id: string; title: string; tags: readonly string[] }

export type Surprise<P extends PaperRef = PaperRef> =
  | { kind: "gem"; id: string; paper: P }
  | { kind: "connection"; id: string; paper: P; a: NoteRef; b: NoteRef; via: [string, string] }
  | { kind: "recall"; id: string; item: LikedRef };

export const GAP_MIN = 5;
export const GAP_MAX = 7;

const norm = (t: string) => t.trim().toLowerCase();
/** arXiv categories (cs.AI, cond-mat.dis-nn) are too broad to count as a real link. */
const isBroad = (t: string) => /^[a-z-]+\.[a-z-]+$/i.test(t);

/**
 * A connection card needs a real link on both sides: the paper shares a tag with note `a` and a tag
 * with a different note `b`, and a/b are not already wikilinked to each other (else nothing new).
 */
export function findConnection<P extends PaperRef>(paper: P, notes: readonly NoteRef[]): Surprise<P> | null {
  const tags = new Set(paper.tags.map(norm).filter((t) => t && !isBroad(t)));
  if (tags.size === 0) return null;
  const hits = notes.flatMap((n) => {
    const shared = n.tags.map(norm).find((t) => tags.has(t));
    return shared ? [{ note: n, tag: shared }] : [];
  });
  for (let i = 0; i < hits.length; i++) {
    for (let j = i + 1; j < hits.length; j++) {
      const a = hits[i].note;
      const b = hits[j].note;
      const isLinked = a.links.includes(b.slug) || b.links.includes(a.slug);
      if (a.slug !== b.slug && !isLinked) {
        return { kind: "connection", id: `connection:${paper.id}:${a.slug}:${b.slug}`, paper, a, b, via: [hits[i].tag, hits[j].tag] };
      }
    }
  }
  return null;
}

interface PoolInput<P extends PaperRef> {
  gems: readonly P[];
  fresh: readonly P[];
  notes: readonly NoteRef[];
  liked: readonly LikedRef[];
}

/** Every surprise we can back with real data; empty when there is nothing honest to show. */
export function surprisePool<P extends PaperRef>({ gems, fresh, notes, liked }: PoolInput<P>): Surprise<P>[] {
  const out: Surprise<P>[] = gems.map((paper) => ({ kind: "gem", id: `gem:${paper.id}`, paper }));
  for (const p of fresh) {
    const c = findConnection(p, notes);
    if (c) out.push(c);
  }
  for (const item of liked) out.push({ kind: "recall", id: `recall:${item.id}`, item });
  return out;
}

/** Next gap in [GAP_MIN, GAP_MAX] from a [0,1) random draw. */
export const nextGap = (rand: () => number) => GAP_MIN + Math.min(GAP_MAX - GAP_MIN, Math.floor(rand() * (GAP_MAX - GAP_MIN + 1)));

/**
 * Inserts one surprise after every 5–7 items (gap re-drawn each time), each drawn at random from the
 * pool without repeats. Stops inserting when the pool runs dry; never inserts after the last item.
 */
export function insertSurprises<T, S>(items: readonly T[], pool: readonly S[], rand: () => number = Math.random): Array<T | S> {
  const left = [...pool];
  const out: Array<T | S> = [];
  let gap = nextGap(rand);
  let run = 0;
  items.forEach((item, i) => {
    out.push(item);
    run += 1;
    if (run >= gap && left.length > 0 && i < items.length - 1) {
      out.push(left.splice(Math.floor(rand() * left.length), 1)[0]);
      run = 0;
      gap = nextGap(rand);
    }
  });
  return out;
}
