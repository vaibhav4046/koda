/** Explore feed: sourced -> candidates -> cheap first pass (top 150) -> multi-objective scoring -> diversity -> shown. */
import type { Paper, RankedPaper, VaultNote } from "../types";
import { termVector, type SparseVec } from "../context/bm25";
import { effectiveTaste, type Profile } from "../context/cognition";
import { generateCandidates, isWebItem } from "./candidates";
import { diversify } from "./diversity";
import { firstPassScore, scoreCandidate, type RankContext } from "./ranker";

export interface RankOptions {
  interestTopics?: string[]; k?: number; now?: number; topic?: string;
  /** Max share of shown items that are blogs/articles (For-you: 1 in 5). Search passes 1. */
  webShare?: number;
  webCap?: number;
}
export interface RankResult { papers: RankedPaper[]; funnel: { sourced: number; firstPass: number; ranked: number; shown: number } }

const FIRST_PASS_KEEP = 150;
const WEB_SHARE = 0.2;

const unit = (v: SparseVec): SparseVec => {
  const n = Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0)) || 1;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x / n]));
};
const addVecs = (a: SparseVec, b: SparseVec): SparseVec => {
  const out = { ...a };
  for (const [k, x] of Object.entries(b)) out[k] = (out[k] ?? 0) + x;
  return out;
};
const SEED_NOTES = 20;

export function rankContext(profile: Profile, notes: VaultNote[], papers: Paper[], now?: number): RankContext {
  return {
    taste: effectiveTaste(profile, notes),
    prototypes: profile.dislikePrototypes,
    suppressed: profile.suppressed,
    maxUpvotes: Math.max(0, ...papers.map((p) => p.upvotes)),
    now,
  };
}

export function rankPapers(papers: Paper[], profile: Profile, notes: VaultNote[], opts: RankOptions = {}): RankResult {
  const disliked = new Set(profile.disliked);
  const filed = new Set(notes.flatMap((n) => [n.arxivId, n.title.toLowerCase()]).filter(Boolean));
  const fresh = papers.filter((p) => !disliked.has(p.id) && !filed.has(p.arxivId) && !filed.has(p.title.toLowerCase()));
  const seeds = [
    profile.signals.like,
    profile.signals.authored,
    ...notes.slice(-SEED_NOTES).map((n) => termVector(`${n.title} ${n.tags.join(" ")} ${n.summary}`)),
  ].filter((v) => Object.keys(v).length > 0);

  const base = rankContext(profile, notes, fresh, opts.now);
  // An explicit run topic steers affinity: taste and topic are unit-normalised and summed.
  const ctx = opts.topic ? { ...base, taste: addVecs(unit(base.taste), unit(termVector(opts.topic))) } : base;
  const candidates = generateCandidates({ papers: fresh, seeds, interestTopics: opts.interestTopics ?? [], webCap: opts.webCap });
  const firstPass = candidates
    .map((c) => ({ c, s: firstPassScore(c, ctx) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, FIRST_PASS_KEEP)
    .map((x) => x.c);
  const k = opts.k ?? 24;
  const scored = firstPass.map((c) => scoreCandidate(c, ctx));
  const webKeep = new Set(scored.filter((s) => isWebItem(s.paper)).sort((a, b) => b.final - a.final).slice(0, Math.floor(k * (opts.webShare ?? WEB_SHARE))));
  const ranked = scored.filter((s) => !isWebItem(s.paper) || webKeep.has(s));
  const shown = diversify(ranked, k);

  return {
    papers: shown.map((s) => ({
      ...s.paper,
      matchScore: Number(Math.min(1, Math.max(0, s.final)).toFixed(3)),
      isExploration: s.isExploration,
      breakdown: s.breakdown,
      retriever: s.retriever,
      predicted: s.predicted,
    })),
    funnel: { sourced: papers.length, firstPass: firstPass.length, ranked: ranked.length, shown: shown.length },
  };
}
