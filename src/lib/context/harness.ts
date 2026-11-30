/**
 * Personalised harness, after HyperHarness (Tan et al., arXiv 2611.29062): a history digest becomes a
 * per-user harness with three hooks (route / keep / guidance). KODA's harness is declarative JSON in a
 * restricted, zod-validated schema (no generated code), and a rebuilt harness is adopted only if it
 * scores strictly better than the current one on a held-out split of rated papers (NDCG@5).
 */
import { z } from "zod";
import type { Paper, VaultNote } from "../types";
import { paths, readJson, writeJson } from "../fsio";
import { appendAudit } from "../safety/audit";
import { termVector, tokenize } from "./bm25";
import { applySignal, emptyProfile, paperText, tasteTopics, type Profile, type RatedItem } from "./cognition";
import { rankContext } from "../watch/recommender";
import { scoreCandidate } from "../watch/ranker";

const topicList = z.array(z.string().min(1).max(40)).max(12);
export const HarnessSchema = z.object({
  version: z.number().int().nonnegative(),
  builtAt: z.string(),
  route: z.object({ deepTopics: topicList, depthByTopic: z.record(z.enum(["shallow", "deep"])), alwaysGraphExpand: z.boolean() }),
  keep: z.object({ mustMatchAny: topicList, blockTopics: topicList, minNovelty: z.number().min(0).max(1) }),
  guidance: z.array(z.string().min(1).max(140)).max(5),
  evidence: z.object({ likes: z.number(), skips: z.number(), dislikes: z.number(), authored: z.number() }),
  heldOut: z.object({ items: z.number(), oldScore: z.number().nullable(), newScore: z.number().nullable(), gate: z.enum(["improved", "kept-old", "insufficient-data", "initial"]) }).optional(),
});
export type Harness = z.infer<typeof HarnessSchema>;

const DAY = 86_400_000;
const HELD_OUT_FRACTION = 0.2;
const MIN_HELD_OUT = 3;

export function loadHarness(): Harness | null {
  const parsed = HarnessSchema.safeParse(readJson<unknown>(paths.harness(), null));
  return parsed.success ? parsed.data : null;
}

/** Deterministic digest of the profile into route/keep/guidance rules. */
export function buildHarness(profile: Profile, notes: VaultNote[], version: number): Harness {
  const topics = tasteTopics(profile, notes, 8).map((t) => t.topic);
  const liked = new Set(Object.entries(profile.signals.like).filter(([, w]) => w > 0.15).map(([t]) => t));
  const depthByTopic = Object.fromEntries(topics.map((t) => [t, liked.has(t) ? "deep" : "shallow"] as const));
  const now = Date.now();
  const blockTopics = profile.suppressed.filter((s) => 0.5 ** ((now - Date.parse(s.at)) / DAY / 3) > 0.25).map((s) => s.topic);
  const c = profile.counts;
  const guidance = [
    c.like + c.authored >= 3 ? "Lead with the method and concrete numbers; the user engages with technical detail." : "Keep answers short and define jargon; the user's interests are still forming.",
    c.skip > c.like * 3 ? "The user skims a lot: put the single most useful takeaway first." : "",
    blockTopics.length ? `De-emphasise: ${blockTopics.slice(0, 3).join(", ")}.` : "",
    "Flag evidence that comes from weak-signal sources (labelled [weak-signal]) as tentative.",
  ].filter(Boolean);
  return {
    version,
    builtAt: new Date().toISOString(),
    route: { deepTopics: topics.filter((t) => depthByTopic[t] === "deep"), depthByTopic, alwaysGraphExpand: c.like + c.authored >= 3 },
    keep: { mustMatchAny: topics.slice(0, 6), blockTopics, minNovelty: c.skip > 20 ? 0.5 : 0.35 },
    guidance,
    evidence: { likes: c.like, skips: c.skip, dislikes: c.dislike, authored: c.authored },
  };
}

export function blockedBy(h: Harness | null, text: string): string | null {
  if (!h) return null;
  const toks = new Set(tokenize(text));
  return h.keep.blockTopics.find((t) => tokenize(t).every((x) => toks.has(x))) ?? null;
}

const ndcgAt5 = (labels: number[]): number => {
  const dcg = (ls: number[]) => ls.slice(0, 5).reduce((s, l, i) => s + l / Math.log2(i + 2), 0);
  const ideal = dcg([...labels].sort((a, b) => b - a));
  return ideal ? dcg(labels) / ideal : 0;
};

/** NDCG@5 of the recommender + harness keep rules on held-out ratings, trained only on earlier ratings. */
export function heldOutScore(h: Harness | null, rated: RatedItem[], notes: VaultNote[]): number {
  const split = Math.floor(rated.length * (1 - HELD_OUT_FRACTION));
  const train = rated.slice(0, split);
  const test = rated.slice(split);
  const asPaper = (r: RatedItem): Paper => ({ ...r, authors: [], url: "", source: "arxiv" });
  const trained = train.reduce((p, r) => applySignal(p, asPaper(r), r.label ? "like" : "dislike"), emptyProfile());
  const ctx = rankContext(trained, notes, test.map(asPaper));
  const scored = test.map((r) => {
    const text = `${r.title} ${r.tags.join(" ")}`;
    const paper = asPaper(r);
    const vec = termVector(paperText(paper));
    let s = scoreCandidate({ paper, vec, retriever: [] }, ctx).final;
    if (blockedBy(h, text)) s -= 0.5;
    if (h?.keep.mustMatchAny.some((t) => tokenize(text).includes(t))) s += 0.1;
    return { s, label: r.label };
  });
  return Number(ndcgAt5(scored.sort((a, b) => b.s - a.s).map((x) => x.label)).toFixed(4));
}

export interface RebuildResult { harness: Harness; adopted: boolean; oldScore: number | null; newScore: number | null; gate: NonNullable<Harness["heldOut"]>["gate"] }

/** Rebuild from the profile; adopt only if held-out NDCG@5 strictly improves (ties keep the old harness). */
export function rebuildHarness(profile: Profile, notes: VaultNote[]): RebuildResult {
  const old = loadHarness();
  const candidate = buildHarness(profile, notes, (old?.version ?? 0) + 1);
  const testItems = profile.rated.length - Math.floor(profile.rated.length * (1 - HELD_OUT_FRACTION));
  let gate: RebuildResult["gate"];
  let oldScore: number | null = null;
  let newScore: number | null = null;
  if (!old) gate = "initial";
  else if (testItems < MIN_HELD_OUT) gate = "insufficient-data";
  else {
    oldScore = heldOutScore(old, profile.rated, notes);
    newScore = heldOutScore(candidate, profile.rated, notes);
    gate = newScore > oldScore ? "improved" : "kept-old";
  }
  const adopted = gate !== "kept-old";
  const harness = HarnessSchema.parse(adopted ? { ...candidate, heldOut: { items: testItems, oldScore, newScore, gate } } : { ...old, heldOut: { items: testItems, oldScore, newScore, gate } });
  writeJson(paths.harness(), harness);
  appendAudit({ actor: "harness", action: "harness_rebuild", target: `v${harness.version}`, decision: "INFO", reason: `${gate}: held-out NDCG@5 old=${oldScore} new=${newScore}`, input: harness });
  return { harness, adopted, oldScore, newScore, gate };
}

/** Route hook: how deep to retrieve for this query. */
export function routeFor(h: Harness | null, query: string): { stage2K: number; graphExpand: boolean; depth: "shallow" | "deep" } {
  if (!h) return { stage2K: 10, graphExpand: true, depth: "shallow" };
  const toks = new Set(tokenize(query));
  const deep = h.route.deepTopics.some((t) => tokenize(t).some((x) => toks.has(x)));
  return { stage2K: deep ? 16 : 10, graphExpand: deep || h.route.alwaysGraphExpand, depth: deep ? "deep" : "shallow" };
}
