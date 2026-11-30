/** Diversity re-ranking: MMR (lambda 0.78), max two consecutive cards per top tag, exploration slot every 6th. */
import { cosine } from "../context/bm25";
import type { Scored } from "./ranker";

const LAMBDA = 0.78;
const MAX_RUN = 2;
const EXPLORE_EVERY = 6;

const topTag = (s: Scored) => s.paper.tags[0]?.toLowerCase() ?? "";

export interface Slotted extends Scored { isExploration: boolean }

export function diversify(items: Scored[], k: number): Slotted[] {
  const pool = [...items].sort((a, b) => b.final - a.final);
  const explore = pool.filter((s) => s.retriever.includes("exploration"));
  const out: Slotted[] = [];
  const taken = new Set<Scored>();

  const runBlocked = (s: Scored) => out.length >= MAX_RUN && out.slice(-MAX_RUN).every((o) => topTag(o) === topTag(s) && topTag(s) !== "");

  while (out.length < k && taken.size < pool.length) {
    if ((out.length + 1) % EXPLORE_EVERY === 0) {
      const e = explore.find((s) => !taken.has(s));
      if (e) {
        taken.add(e);
        out.push({ ...e, isExploration: true });
        continue;
      }
    }
    let best: Scored | null = null;
    let bestScore = -Infinity;
    for (const s of pool) {
      if (taken.has(s)) continue;
      const sim = out.length ? Math.max(...out.map((o) => cosine(o.vec, s.vec))) : 0;
      const mmr = LAMBDA * s.final - (1 - LAMBDA) * sim - (runBlocked(s) ? 10 : 0);
      if (mmr > bestScore) {
        bestScore = mmr;
        best = s;
      }
    }
    if (!best) break;
    taken.add(best);
    out.push({ ...best, isExploration: false });
  }
  return out;
}
