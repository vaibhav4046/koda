/**
 * Learned ranker from the owner's own feedback (micrograd spirit: hand-written forward/backward, plain SGD).
 * Model: logistic regression p = sigmoid(w.x + b) on the ranker's features, soft labels, L2 on w.
 * Features are computed "as of" each event (profile built only from earlier events) so nothing leaks.
 * Gate: train on the oldest 80%, compare NDCG@5 vs the hand-set scoreCandidate on the newest 20%;
 * adopt only if strictly better and >= 20 events. MLP skipped: LR is the baseline it would have to beat.
 */
import type { Paper, VaultNote } from "../types";
import { applySignal, emptyProfile, examination, paperText, type Profile, type RatedItem } from "../context/cognition";
import { termVector } from "../context/bm25";
import { paths, readJson, writeJson } from "../fsio";
import { appendAudit } from "../safety/audit";
import { rankContext } from "./recommender";
import { scoreCandidate } from "./ranker";

export type FeedbackSignal = "like" | "cite" | "open" | "skip" | "dislike";
export interface FeedbackEvent { item: RatedItem; signal: FeedbackSignal; position?: number; retriever?: string[]; underrated?: number }
export interface Example { x: number[]; y: number; w: number; hand: number }
export interface Model { w: number[]; b: number }
export interface LearnedDecision { events: number; gate: "adopted" | "kept-hand" | "insufficient-data"; handNdcg: number | null; learnedNdcg: number | null; model: Model | null; at: string }

export const MIN_EVENTS = 20;
const HELD_OUT = 0.2;
const RETRIEVERS = ["taste-neighbors", "topic", "trending", "fresh", "exploration"];
const LABEL: Record<FeedbackSignal, number> = { like: 1, cite: 1, open: 0.6, skip: 0.2, dislike: 0 };
const PROFILE_SIGNAL: Record<FeedbackSignal, "like" | "open" | "skip" | "dislike"> = { like: "like", cite: "like", open: "open", skip: "skip", dislike: "dislike" };
const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z));
const asPaper = (r: RatedItem): Paper => ({ ...r, authors: [], url: "", source: "arxiv" });

/** profile.rated only stores like (1) / dislike (0); richer typed events can be passed directly. */
export const eventsFromProfile = (p: Profile): FeedbackEvent[] => p.rated.map((item) => ({
  item, signal: item.signal === "authored" ? "like" : (item.signal ?? (item.label ? "like" : "dislike")), position: item.position,
}));

/** Feature vector per event, using a profile built only from events strictly before it. */
export function buildExamples(events: FeedbackEvent[], notes: VaultNote[]): Example[] {
  let profile = emptyProfile();
  return events.map((e) => {
    const paper = asPaper(e.item);
    const s = scoreCandidate({ paper, vec: termVector(paperText(paper)), retriever: [] }, rankContext(profile, notes, [paper]));
    const b = s.breakdown;
    const x = [b.affinity, b.repulsion, b.freshness, b.velocity, ...RETRIEVERS.map((r) => (e.retriever?.includes(r) ? 1 : 0)), e.underrated ?? 0, e.position === undefined ? 0 : examination(e.position)];
    profile = applySignal(profile, paper, PROFILE_SIGNAL[e.signal], e.position);
    return { x, y: LABEL[e.signal], w: e.signal === "skip" ? examination(e.position) : 1, hand: s.final };
  });
}

/** Mean weighted soft-label cross-entropy + (l2/2)|w|^2, with its analytic gradient. */
export function lossAndGrad(m: Model, data: Example[], l2: number): { loss: number; gw: number[]; gb: number } {
  const gw = m.w.map((wi) => l2 * wi);
  let gb = 0;
  let loss = (l2 / 2) * m.w.reduce((s, wi) => s + wi * wi, 0);
  const n = Math.max(1, data.length);
  for (const d of data) {
    const p = sigmoid(d.x.reduce((s, xi, i) => s + xi * m.w[i], m.b));
    loss -= (d.w * (d.y * Math.log(p + 1e-12) + (1 - d.y) * Math.log(1 - p + 1e-12))) / n;
    const g = (d.w * (p - d.y)) / n;
    d.x.forEach((xi, i) => (gw[i] += g * xi));
    gb += g;
  }
  return { loss, gw, gb };
}

export function train(data: Example[], opts: { epochs?: number; lr?: number; l2?: number } = {}): { model: Model; losses: number[] } {
  const dim = data[0]?.x.length ?? 0;
  let model: Model = { w: new Array<number>(dim).fill(0), b: 0 };
  const losses: number[] = [];
  for (let e = 0; e < (opts.epochs ?? 300); e++) {
    const { loss, gw, gb } = lossAndGrad(model, data, opts.l2 ?? 0.01);
    losses.push(loss);
    model = { w: model.w.map((wi, i) => wi - (opts.lr ?? 0.5) * gw[i]), b: model.b - (opts.lr ?? 0.5) * gb };
  }
  return { model, losses };
}

export const predict = (m: Model, x: number[]): number => sigmoid(x.reduce((s, xi, i) => s + xi * m.w[i], m.b));

export function ndcgAt5(scored: { s: number; y: number }[]): number {
  const dcg = (ys: number[]) => ys.slice(0, 5).reduce((s, y, i) => s + y / Math.log2(i + 2), 0);
  const ideal = dcg(scored.map((d) => d.y).sort((a, b) => b - a));
  return ideal ? dcg([...scored].sort((a, b) => b.s - a.s).map((d) => d.y)) / ideal : 0;
}

/** Train, gate against the hand-set weights on the time-ordered held-out 20%, record the decision. */
export function evaluateLearnedRanker(events: FeedbackEvent[], notes: VaultNote[], record = true): LearnedDecision {
  const at = new Date().toISOString();
  let decision: LearnedDecision;
  if (events.length < MIN_EVENTS) decision = { events: events.length, gate: "insufficient-data", handNdcg: null, learnedNdcg: null, model: null, at };
  else {
    const ex = buildExamples(events, notes);
    const split = Math.floor(ex.length * (1 - HELD_OUT));
    const { model } = train(ex.slice(0, split));
    const test = ex.slice(split);
    const handNdcg = Number(ndcgAt5(test.map((d) => ({ s: d.hand, y: d.y }))).toFixed(4));
    const learnedNdcg = Number(ndcgAt5(test.map((d) => ({ s: predict(model, d.x), y: d.y }))).toFixed(4));
    const better = learnedNdcg > handNdcg;
    decision = { events: events.length, gate: better ? "adopted" : "kept-hand", handNdcg, learnedNdcg, model: better ? model : null, at };
  }
  if (record) {
    // Additive field on the harness file; harness rebuilds re-parse with zod, so re-run after a rebuild.
    writeJson(paths.harness(), { ...readJson<Record<string, unknown>>(paths.harness(), {}), learnedRanker: decision });
    appendAudit({ actor: "harness", action: "learned_ranker_gate", target: "watch/ranker", decision: "INFO", reason: `${decision.gate}: events=${decision.events} hand NDCG@5=${decision.handNdcg} learned=${decision.learnedNdcg}`, input: decision });
  }
  return decision;
}
