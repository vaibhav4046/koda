/**
 * Today's Stack: a bounded daily batch (6–8 items) with progress, a caught-up state and local-date rollover.
 * Pure: the caller persists the state (localStorage) and supplies candidates.
 */
import type { ScoreBreakdown } from "@/lib/types";
import { pageEstimate } from "./spark";

export const STACK_MIN = 6;
export const STACK_MAX = 8;
const ABSTRACT_KEEP = 1500;

export interface StackItem {
  id: string;
  title: string;
  abstract: string;
  tags: string[];
  url: string;
  /** Vault slug when the item is already filed (sweep) or after a like files it. */
  slug?: string;
  /** Where it came from: today's sweep (already in the vault) or the ranked feed. */
  origin: "sweep" | "ranked";
  /** Display extras kept so the stack renders after a reload without refetching. */
  publishedAt?: string;
  thumbnailUrl?: string;
  arxivId?: string;
  matchScore?: number;
  /** Ranker score parts behind matchScore; absent for vault-only items (never scored). */
  breakdown?: ScoreBreakdown;
}

export interface StackState {
  date: string;
  items: StackItem[];
  reviewedIds: string[];
  likedTodayIds: string[];
  likedSlugs: string[];
}

export type Review = "like" | "dislike" | "seen";

/** Local calendar date as YYYY-MM-DD. */
export function localDate(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const freshState = (date: string): StackState => ({ date, items: [], reviewedIds: [], likedTodayIds: [], likedSlugs: [] });

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Validates stored JSON; a different date (rollover) or garbage starts a fresh stack. */
export function restore(raw: unknown, today: string): StackState {
  if (typeof raw !== "object" || raw === null) return freshState(today);
  const r = raw as Record<string, unknown>;
  if (r.date !== today) return freshState(today);
  const items = Array.isArray(r.items)
    ? r.items.filter((i): i is StackItem => typeof i === "object" && i !== null && typeof (i as StackItem).id === "string" && typeof (i as StackItem).title === "string")
    : [];
  return { date: today, items, reviewedIds: strings(r.reviewedIds), likedTodayIds: strings(r.likedTodayIds), likedSlugs: strings(r.likedSlugs) };
}

/** Sweep-filed items first, then top-ranked unreviewed ones, deduped, 6–8 total (fewer only if nothing else exists). */
export function pickStack(sweep: StackItem[], ranked: StackItem[], seenBefore: ReadonlySet<string> = new Set()): StackItem[] {
  const out: StackItem[] = [];
  const ids = new Set<string>();
  const add = (i: StackItem) => {
    const key = i.title.toLowerCase();
    if (ids.has(i.id) || ids.has(key) || out.length >= STACK_MAX) return;
    ids.add(i.id).add(key);
    out.push({ ...i, abstract: i.abstract.slice(0, ABSTRACT_KEEP) });
  };
  const target = Math.max(STACK_MIN, Math.min(STACK_MAX, sweep.length));
  sweep.forEach(add);
  for (const r of ranked) {
    if (out.length >= target) break;
    if (!seenBefore.has(r.id)) add(r);
  }
  return out;
}

export function review(state: StackState, id: string, kind: Review, slug?: string): StackState {
  const reviewedIds = state.reviewedIds.includes(id) ? state.reviewedIds : [...state.reviewedIds, id];
  if (kind !== "like") return { ...state, reviewedIds };
  return {
    ...state,
    reviewedIds,
    likedTodayIds: state.likedTodayIds.includes(id) ? state.likedTodayIds : [...state.likedTodayIds, id],
    likedSlugs: slug && !state.likedSlugs.includes(slug) ? [...state.likedSlugs, slug] : state.likedSlugs,
    items: slug ? state.items.map((i) => (i.id === id ? { ...i, slug } : i)) : state.items,
  };
}

export interface StackProgress { reviewed: number; total: number; isDone: boolean; pagesSkipped: number }

/** Caught up = every stack item reviewed. pagesSkipped sums the (estimated) pages of reviewed items. */
export function progress(state: StackState): StackProgress {
  const reviewed = state.items.filter((i) => state.reviewedIds.includes(i.id));
  return {
    reviewed: reviewed.length,
    total: state.items.length,
    isDone: state.items.length > 0 && reviewed.length === state.items.length,
    pagesSkipped: reviewed.reduce((n, i) => n + pageEstimate(i.abstract).pages, 0),
  };
}
