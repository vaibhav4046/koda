/**
 * Adaptive quizzing: per-concept mastery in .koda/mastery.json.
 *
 * Model = simplified Bayesian Knowledge Tracing (Corbett & Anderson 1995):
 *   p      = P(concept known)
 *   SLIP   = P(wrong | known)      GUESS = P(right | not known)
 *   LEARN  = P(not known -> known) after one practice opportunity
 * Posterior after an answer: correct -> p(1-S) / (p(1-S) + (1-p)G); wrong -> pS / (pS + (1-p)(1-G)).
 * Simplification: the LEARN transition is applied only after a correct answer, so a miss never raises p.
 * p is clamped to [P_MIN, P_MAX] so one answer can never make a concept "certain".
 *
 * Spacing = Leitner boxes 1..5 with review intervals 1/2/4/8/16 days: right -> next box, wrong -> box 1.
 * Concept = a note's top tag (first tag). Priors come from existing signals: liked/authored notes raise it,
 * repeated questions on the term (confusion radar, read-only) lower it.
 */
import { loadProfile } from "./context/cognition";
import { p as projectPath, readJson, writeJson } from "./fsio";
import type { QuizLevel } from "./study";
import type { VaultNote } from "./types";

export const SLIP = 0.1;
export const GUESS = 0.25;
export const LEARN = 0.15;
export const P_MIN = 0.02;
export const P_MAX = 0.98;
export const BASE_PRIOR = 0.3;
export const INTERVAL_DAYS = [1, 2, 4, 8, 16] as const;
const DAY_MS = 86_400_000;
const STRONG = 0.75;

export interface ConceptState {
  p: number;
  box: number;
  due: string;
  seen: number;
  wrong: number;
  streakWrong: number;
}
export type MasteryStore = Record<string, ConceptState>;

const file = (): string => projectPath(".koda", "mastery.json");
export const loadMastery = (): MasteryStore => readJson<MasteryStore>(file(), {});
export const saveMastery = (s: MasteryStore): void => writeJson(file(), s);

const clamp = (x: number): number => Math.min(P_MAX, Math.max(P_MIN, x));

/** One BKT step. */
export function bktUpdate(p: number, correct: boolean): number {
  if (!correct) return clamp((p * SLIP) / (p * SLIP + (1 - p) * (1 - GUESS)));
  const post = (p * (1 - SLIP)) / (p * (1 - SLIP) + (1 - p) * GUESS);
  return clamp(post + (1 - post) * LEARN);
}

/** Leitner: right moves up one box (max 5), wrong drops to box 1. */
export const nextBox = (box: number, correct: boolean): number => (correct ? Math.min(INTERVAL_DAYS.length, box + 1) : 1);
export const dueAfter = (box: number, now: Date): string => new Date(now.getTime() + INTERVAL_DAYS[box - 1] * DAY_MS).toISOString();

export function levelFor(p: number): QuizLevel {
  if (p < 0.4) return "easy";
  if (p < STRONG) return "medium";
  return "hard";
}

export const conceptOf = (note: Pick<VaultNote, "tags">): string | null => note.tags[0]?.toLowerCase() ?? null;

/** Concept -> its note slugs, for the given notes. */
export function conceptsOf(notes: Pick<VaultNote, "slug" | "tags">[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const n of notes) {
    const c = conceptOf(n);
    if (c) out.set(c, [...(out.get(c) ?? []), n.slug]);
  }
  return out;
}

export interface PriorSignals {
  liked: Set<string>;
  /** Term weights from notes the user authored (cognition "authored" signal). */
  authored: Record<string, number>;
  confusion: Record<string, number>;
}

/** Prior p(known) for a concept never quizzed before. */
export function priorFor(concept: string, notes: Pick<VaultNote, "slug" | "arxivId">[], sig: PriorSignals): number {
  const terms = concept.split(/[^a-z0-9]+/).filter((t) => t.length > 2);
  const liked = notes.some((n) => sig.liked.has(n.slug) || (n.arxivId !== undefined && sig.liked.has(`arxiv:${n.arxivId}`)));
  const authored = terms.some((t) => (sig.authored[t] ?? 0) > 0);
  const confused = terms.some((t) => (sig.confusion[t] ?? 0) >= 2);
  return clamp(BASE_PRIOR + (liked ? 0.15 : 0) + (authored ? 0.2 : 0) - (confused ? 0.15 : 0));
}

export function loadSignals(): PriorSignals {
  const profile = loadProfile();
  return { liked: new Set(profile.liked), authored: profile.signals.authored, confusion: profile.confusion };
}

export const freshState = (prior: number, now: Date): ConceptState => ({ p: prior, box: 1, due: now.toISOString(), seen: 0, wrong: 0, streakWrong: 0 });

export function applyAnswer(state: ConceptState, correct: boolean, now: Date): ConceptState {
  const box = nextBox(state.box, correct);
  return {
    p: bktUpdate(state.p, correct),
    box,
    due: dueAfter(box, now),
    seen: state.seen + 1,
    wrong: state.wrong + (correct ? 0 : 1),
    streakWrong: correct ? 0 : state.streakWrong + 1,
  };
}

export const isDue = (s: ConceptState, now: Date): boolean => new Date(s.due).getTime() <= now.getTime();

export interface QuizPick {
  concept: string;
  state: ConceptState;
  level: QuizLevel;
  reason: string;
}

const EASIER: Record<QuizLevel, QuizLevel> = { hard: "medium", medium: "easy", easy: "easy" };

/** Due concepts first (weakest first), then the weakest overall. Two misses in a row step the level down. */
export function selectNext(states: Record<string, ConceptState>, now: Date): QuizPick | null {
  const entries = Object.entries(states);
  if (!entries.length) return null;
  const ranked = [...entries].sort(([, a], [, b]) => Number(isDue(b, now)) - Number(isDue(a, now)) || a.p - b.p);
  const [concept, state] = ranked[0];
  const base = levelFor(state.p);
  if (state.streakWrong >= 2) return { concept, state, level: EASIER[base], reason: `You missed this ${state.streakWrong} times in a row — trying an easier one` };
  if (state.seen === 0) return { concept, state, level: base, reason: `New concept — checking what you already know (start at ${Math.round(state.p * 100)}%)` };
  if (isDue(state, now)) return { concept, state, level: base, reason: `Due for review (box ${state.box}), mastery ${Math.round(state.p * 100)}%` };
  return { concept, state, level: base, reason: `Nothing due — practising your weakest concept (${Math.round(state.p * 100)}%)` };
}

/** Scope states: stored state, or a fresh prior-seeded state for concepts never quizzed. */
export function scopeStates(notes: VaultNote[], store: MasteryStore, sig: PriorSignals, now: Date): { states: Record<string, ConceptState>; slugsBy: Map<string, string[]> } {
  const slugsBy = conceptsOf(notes);
  const bySlug = new Map(notes.map((n) => [n.slug, n]));
  const states: Record<string, ConceptState> = {};
  for (const [c, slugs] of slugsBy) {
    states[c] = store[c] ?? freshState(priorFor(c, slugs.flatMap((s) => bySlug.get(s) ?? []), sig), now);
  }
  return { states, slugsBy };
}

export interface MasterySummary {
  total: number;
  strong: number;
  due: number;
}

export function summarize(store: MasteryStore, now: Date): MasterySummary {
  const all = Object.values(store);
  return { total: all.length, strong: all.filter((s) => s.p >= STRONG).length, due: all.filter((s) => isDue(s, now)).length };
}
