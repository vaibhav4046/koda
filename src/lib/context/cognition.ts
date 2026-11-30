/**
 * Taste profile in .koda/profile.json. Rocchio-style EMA over sparse term vectors, kept per signal type
 * (like / open / authored / skip / dislike) plus a blended vector, dislike prototypes, topic suppression
 * ("see fewer like this") and a confusion radar of repeated question terms.
 */
import type { Paper, TasteTopic, VaultNote } from "../types";
import { paths, readJson, writeJson } from "../fsio";
import { termVector, tokenize, type SparseVec } from "./bm25";

export type Signal = "like" | "open" | "authored" | "skip" | "dislike";

export const SIGNAL_WEIGHT: Record<Signal, number> = { like: 1.0, open: 0.2, authored: 1.2, skip: -0.15, dislike: -0.6 };

export interface RatedItem {
  id: string; label: 0 | 1; at: string; title: string; tags: string[]; abstract: string; publishedAt: string; upvotes: number;
  /** Typed feedback, so the learned ranker can train on opens and skips too, not just likes/dislikes. */
  signal?: "like" | "cite" | "open" | "skip" | "dislike" | "authored";
  position?: number;
}

export interface Profile {
  version: 2;
  taste: SparseVec;
  signals: Record<Signal, SparseVec>;
  counts: Record<Signal, number>;
  dislikePrototypes: SparseVec[];
  liked: string[];
  disliked: string[];
  rated: RatedItem[];
  suppressed: { topic: string; at: string }[];
  confusion: Record<string, number>;
  updatedAt: string;
}

export const DECAY = 0.92;
const MAX_TERMS = 400;
const MAX_PROTOTYPES = 20;
const MAX_RATED = 200;
const emptySignals = <T>(v: () => T): Record<Signal, T> => ({ like: v(), open: v(), authored: v(), skip: v(), dislike: v() });

export const emptyProfile = (): Profile => ({
  version: 2, taste: {}, signals: emptySignals(() => ({})), counts: emptySignals(() => 0), dislikePrototypes: [],
  liked: [], disliked: [], rated: [], suppressed: [], confusion: {}, updatedAt: new Date().toISOString(),
});

export function loadProfile(): Profile {
  const p = readJson<Partial<Profile>>(paths.profile(), {});
  return { ...emptyProfile(), ...p, signals: { ...emptyProfile().signals, ...p.signals }, counts: { ...emptyProfile().counts, ...p.counts } };
}

export const saveProfile = (p: Profile): void => writeJson(paths.profile(), { ...p, updatedAt: new Date().toISOString() });

export const paperText = (p: Pick<Paper, "title" | "abstract" | "tags">): string => `${p.title} ${p.tags.join(" ")} ${p.tags.join(" ")} ${p.abstract}`;

function blend(base: SparseVec, add: SparseVec, weight: number): SparseVec {
  const out: SparseVec = {};
  for (const [k, v] of Object.entries(base)) out[k] = v * DECAY;
  for (const [k, v] of Object.entries(add)) out[k] = (out[k] ?? 0) + weight * v;
  const top = Object.entries(out).filter(([, v]) => Math.abs(v) > 1e-3).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, MAX_TERMS);
  return Object.fromEntries(top);
}

/** Position-bias correction: a skip at grid position k counts only as much as it was likely examined. */
export const examination = (position = 0): number => 1 / Math.log2(position + 2);

/** Returns a new profile; callers persist it with saveProfile. */
export function applySignal(profile: Profile, paper: Pick<Paper, "id" | "title" | "abstract" | "tags" | "publishedAt" | "upvotes">, signal: Signal, position?: number): Profile {
  const vec = termVector(paperText(paper));
  const weight = SIGNAL_WEIGHT[signal] * (signal === "skip" ? examination(position) : 1);
  const next: Profile = {
    ...profile,
    taste: blend(profile.taste, vec, weight),
    signals: { ...profile.signals, [signal]: blend(profile.signals[signal], vec, Math.abs(weight)) },
    counts: { ...profile.counts, [signal]: profile.counts[signal] + 1 },
  };
  if (signal === "like" || signal === "authored") {
    next.liked = [...profile.liked.filter((x) => x !== paper.id), paper.id];
    next.disliked = profile.disliked.filter((x) => x !== paper.id);
  }
  if (signal === "dislike") {
    next.disliked = [...profile.disliked.filter((x) => x !== paper.id), paper.id];
    next.liked = profile.liked.filter((x) => x !== paper.id);
    next.dislikePrototypes = [...profile.dislikePrototypes, vec].slice(-MAX_PROTOTYPES);
    const topic = paper.tags[0];
    if (topic) next.suppressed = [...profile.suppressed.filter((s) => s.topic !== topic), { topic, at: new Date().toISOString() }];
  }
  {
    const item: RatedItem = {
      id: paper.id, label: signal === "like" || signal === "authored" || signal === "open" ? 1 : 0,
      at: new Date().toISOString(), title: paper.title, signal, position,
      tags: paper.tags, abstract: paper.abstract.slice(0, 600), publishedAt: paper.publishedAt, upvotes: paper.upvotes,
    };
    next.rated = [...profile.rated.filter((r) => r.id !== paper.id), item].slice(-MAX_RATED);
  }
  return next;
}

/** Cold start: a taste vector built from the vault's tags and titles. */
export function effectiveTaste(profile: Profile, notes: VaultNote[]): SparseVec {
  if (Object.keys(profile.taste).length) return profile.taste;
  return termVector(notes.map((n) => `${n.tags.join(" ")} ${n.tags.join(" ")} ${n.title}`).join(" "));
}

// Generic words survive tokenization but make bad sweep topics ("across", "based", "models").
const TOPIC_STOP = new Set(
  "across based models tokens papers paper study studies using towards approach approaches results methods model data systems system research analysis tasks task work new novel existing proposed recent also latter former".split(" "),
);
const isTopic = (term: string, weight: number): boolean =>
  weight >= 0.01 && term.length >= 3 && !TOPIC_STOP.has(term) && !/^\d+$/.test(term);

export function tasteTopics(profile: Profile, notes: VaultNote[], k = 8): TasteTopic[] {
  return Object.entries(effectiveTaste(profile, notes))
    .filter(([term, w]) => isTopic(term, w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([topic, weight]) => ({ topic, weight: Number(weight.toFixed(3)) }));
}

export function recordQuery(question: string): void {
  const p = loadProfile();
  const confusion = { ...p.confusion };
  for (const t of new Set(tokenize(question))) confusion[t] = (confusion[t] ?? 0) + 1;
  saveProfile({ ...p, confusion });
}

/** Terms the user keeps asking about: likely gaps worth a paper or a brief. */
export function confusionRadar(profile: Profile, k = 5): { term: string; count: number }[] {
  return Object.entries(profile.confusion)
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([term, count]) => ({ term, count }));
}
