/**
 * Feature scoring and multi-objective heads. The head structure follows YouTube's multi-task ranking
 * (Zhao et al., "Recommending What Video to Watch Next", RecSys 2019): separate engagement and
 * satisfaction predictions combined by fixed weights. Weights here are hand-set, not learned.
 */
import type { ScoreBreakdown } from "../types";
import { cosine, type SparseVec } from "../context/bm25";
import type { Candidate } from "./candidates";

export interface RankContext {
  taste: SparseVec;
  prototypes: SparseVec[];
  suppressed: { topic: string; at: string }[];
  maxUpvotes: number;
  now?: number;
}

export interface Scored extends Candidate {
  breakdown: ScoreBreakdown;
  base: number;
  predicted: { like: number; open: number; skip: number };
  final: number;
}

const DAY = 86_400_000;
const SUPPRESS_HALF_LIFE_DAYS = 3;
const W = { affinity: 0.45, repulsion: 0.3, freshness: 0.15, velocity: 0.1 };
const HEAD = { like: 0.6, open: 0.25, skip: 0.15 };
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const r3 = (x: number) => Number(x.toFixed(3));

export function features(c: Candidate, ctx: RankContext): ScoreBreakdown {
  const now = ctx.now ?? Date.now();
  const ageDays = Math.max(0, (now - (Date.parse(c.paper.publishedAt) || now)) / DAY);
  return {
    affinity: r3(Math.max(0, cosine(c.vec, ctx.taste))),
    repulsion: r3(Math.max(0, ...ctx.prototypes.map((p) => cosine(c.vec, p)))),
    freshness: r3(Math.exp(-ageDays / 7)),
    velocity: r3(ctx.maxUpvotes > 0 ? Math.log1p(c.paper.upvotes) / Math.log1p(ctx.maxUpvotes) : 0),
  };
}

/** Linear score shown in the "Why X%?" breakdown: 0.45a - 0.30r + 0.15f + 0.10v. */
export const linearScore = (b: ScoreBreakdown): number =>
  W.affinity * b.affinity - W.repulsion * b.repulsion + W.freshness * b.freshness + W.velocity * b.velocity;

/** "See fewer like this": a disliked paper's top topic is penalised with a 3-day half-life. */
export function suppression(c: Candidate, ctx: RankContext): number {
  const now = ctx.now ?? Date.now();
  let pen = 0;
  for (const s of ctx.suppressed) {
    if (!c.paper.tags.map((t) => t.toLowerCase()).includes(s.topic.toLowerCase())) continue;
    const days = (now - Date.parse(s.at)) / DAY;
    pen = Math.max(pen, 0.5 ** (days / SUPPRESS_HALF_LIFE_DAYS));
  }
  return pen;
}

/** Cheap first pass (Instagram-style staged ranking): affinity + velocity only. */
export const firstPassScore = (c: Candidate, ctx: RankContext): number =>
  Math.max(0, cosine(c.vec, ctx.taste)) + 0.2 * (ctx.maxUpvotes ? c.paper.upvotes / ctx.maxUpvotes : 0) + (c.retriever.includes("exploration") ? 0.05 : 0);

export function scoreCandidate(c: Candidate, ctx: RankContext): Scored {
  const breakdown = features(c, ctx);
  const base = linearScore(breakdown);
  const predicted = {
    like: r3(sigmoid(8 * (base - 0.12))),
    open: r3(sigmoid(5 * (0.5 * breakdown.affinity + 0.3 * breakdown.freshness + 0.2 * breakdown.velocity - 0.2))),
    skip: r3(sigmoid(6 * (0.25 - breakdown.affinity + breakdown.repulsion))),
  };
  const final = HEAD.like * predicted.like + HEAD.open * predicted.open - HEAD.skip * predicted.skip - 0.3 * breakdown.repulsion - 0.25 * suppression(c, ctx);
  return { ...c, breakdown, base, predicted, final };
}
