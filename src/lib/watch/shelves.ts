/**
 * Spectrum shelves for Explore: underrated -> new -> popular -> classic, each re-ranked by the user's taste.
 * Every shelf reuses the main recommender's pieces: candidate retrievers, multi-objective scoring and MMR diversity.
 * The shelf's own prior (underrated score, freshness, popularity) is blended 50/50 with the taste score.
 */
import type { ExploreResponse, Paper, RankedPaper } from "../types";
import { loadProfile, tasteTopics } from "../context/cognition";
import { listNotes } from "../vault/obsidian";
import { generateCandidates } from "./candidates";
import { diversify } from "./diversity";
import { rankContext } from "./recommender";
import { scoreCandidate } from "./ranker";
import { fetchCandidates } from "./sources";
import { fetchWebExtras } from "./feeds/extras";
import { hostOf } from "./feeds/cache";
import { fetchCitationShelf, isAtLeastMonthsOld, matchedTopics, underratedReason, underratedScore, type CitedPaper } from "./underrated";

export const SHELVES = ["for-you", "underrated", "new", "popular", "classic", "blogs"] as const;
export type Shelf = (typeof SHELVES)[number];

export interface ShelfPaper extends RankedPaper {
  shelf: Shelf;
  /** One line built only from API numbers + matched taste, e.g. "cited 14× — 9 since 2025; matches your 'inference' interest". */
  reason: string;
  citedBy?: number;
}

export interface ShelfResponse extends ExploreResponse { shelf: Shelf; papers: ShelfPaper[]; hasMore: boolean }

const DAY = 86_400_000;
const PAGE = 12;
const PRIOR_WEIGHT = 0.5;
const fmt = (n: number) => n.toLocaleString("en-US");
const isCited = (p: Paper): p is CitedPaper => "citedBy" in p;

function ageLabel(iso: string, now = Date.now()): string {
  const days = Math.max(0, Math.round((now - (Date.parse(iso) || now)) / DAY));
  return days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

/** "Why you" suffix: the first taste topic the paper literally mentions. */
function whyYou(p: Paper, topics: string[]): string {
  const hit = matchedTopics(p, topics).taste[0];
  return hit ? `; matches your '${hit}' interest` : "";
}

interface ShelfSpec { papers: Paper[]; prior: (p: Paper) => number; reason: (p: Paper, topics: string[]) => string; webCap?: number }

function rankShelf(shelf: Shelf, spec: ShelfSpec, offset: number): { papers: ShelfPaper[]; hasMore: boolean; topics: string[] } {
  const profile = loadProfile();
  const notes = listNotes();
  const topics = tasteTopics(profile, notes, 8).map((t) => t.topic);
  const disliked = new Set(profile.disliked);
  const pool = spec.papers.filter((p) => !disliked.has(p.id));
  const ctx = rankContext(profile, notes, pool);
  const seeds = [profile.signals.like, profile.signals.authored].filter((v) => Object.keys(v).length > 0);
  const candidates = generateCandidates({ papers: pool, seeds, interestTopics: topics, perRetriever: 60, webCap: spec.webCap });
  const priors = candidates.map((c) => spec.prior(c.paper));
  const maxPrior = Math.max(1e-9, ...priors);
  const scored = candidates.map((c, i) => {
    const s = scoreCandidate(c, ctx);
    return { ...s, final: (1 - PRIOR_WEIGHT) * s.final + PRIOR_WEIGHT * (priors[i] / maxPrior) };
  });
  const k = Math.min(scored.length, offset + PAGE);
  const shown = diversify(scored, k).slice(offset);
  return {
    hasMore: k < scored.length,
    topics,
    papers: shown.map((s) => ({
      ...s.paper,
      matchScore: Number(Math.min(1, Math.max(0, s.final)).toFixed(3)),
      isExploration: s.isExploration,
      breakdown: s.breakdown,
      retriever: s.retriever,
      predicted: s.predicted,
      shelf,
      reason: spec.reason(s.paper, topics),
      citedBy: isCited(s.paper) ? s.paper.citedBy : undefined,
    })),
  };
}

const popularity = (p: Paper) => Math.log1p(isCited(p) ? p.citedBy : p.upvotes);

async function specFor(shelf: Exclude<Shelf, "for-you">, topics: string[], signal?: AbortSignal): Promise<{ spec: ShelfSpec; sources: ExploreResponse["sources"] }> {
  if (shelf === "underrated") {
    const taste = rankContext(loadProfile(), listNotes(), []).taste;
    const { papers, health } = await fetchCitationShelf("underrated", topics, signal);
    const fresh = papers.filter((p) => isAtLeastMonthsOld(p, 6));
    return {
      sources: { openalex: health },
      spec: { papers: fresh, prior: (p) => (isCited(p) ? underratedScore(p, taste, topics) : 0), reason: (p, t) => (isCited(p) ? underratedReason(p, t) : "") },
    };
  }
  if (shelf === "classic") {
    const { papers, health } = await fetchCitationShelf("classic", topics, signal);
    return {
      sources: { openalex: health },
      spec: { papers, prior: popularity, reason: (p, t) => (isCited(p) ? `cited ${fmt(p.citedBy)}× since ${p.publishedAt.slice(0, 4)} — a foundation${whyYou(p, t)}` : "") },
    };
  }
  if (shelf === "blogs") {
    const web = await fetchWebExtras(topics, signal);
    const papers = web.papers.filter((p) => p.source === "blog" || p.source === "article");
    const freshness = (p: Paper) => Math.exp(-(Date.now() - (Date.parse(p.publishedAt) || 0)) / (30 * DAY));
    return {
      sources: web.health,
      spec: {
        papers,
        webCap: papers.length,
        prior: (p) => 0.5 * freshness(p) + 0.5 * Math.min(1, Math.log1p(p.upvotes) / Math.log1p(1000)),
        reason: (p, t) => (p.source === "article" ? `${p.upvotes} points on Hacker News · ${hostOf(p.url)}` : `${p.authors[0] ?? "blog"} · ${hostOf(p.url)} · ${ageLabel(p.publishedAt)}`) + whyYou(p, t),
      },
    };
  }
  const live = await fetchCandidates({ signal });
  if (shelf === "new") {
    const papers = live.papers.filter((p) => Date.now() - (Date.parse(p.publishedAt) || 0) < 14 * DAY);
    return {
      sources: live.health,
      spec: {
        papers,
        prior: (p) => Math.exp(-(Date.now() - (Date.parse(p.publishedAt) || 0)) / (7 * DAY)),
        reason: (p, t) => `published ${ageLabel(p.publishedAt)}${p.upvotes > 0 ? ` · ${p.upvotes} upvotes on Hugging Face` : ""}${whyYou(p, t)}`,
      },
    };
  }
  const recent = await fetchCitationShelf("popular", topics, signal);
  return {
    sources: { ...live.health, openalex: recent.health },
    spec: {
      papers: [...live.papers.filter((p) => p.upvotes > 0), ...recent.papers],
      prior: popularity,
      reason: (p, t) => (isCited(p) ? `cited ${fmt(p.citedBy)}× since ${p.publishedAt.slice(0, 4)}` : `${p.upvotes} upvotes on Hugging Face`) + whyYou(p, t),
    },
  };
}

export async function getShelf(shelf: Exclude<Shelf, "for-you">, offset = 0, signal?: AbortSignal): Promise<ShelfResponse> {
  const profile = loadProfile();
  const notes = listNotes();
  const taste = tasteTopics(profile, notes, 8);
  const { spec, sources } = await specFor(shelf, taste.map((t) => t.topic), signal);
  const ranked = rankShelf(shelf, spec, offset);
  return { shelf, papers: ranked.papers, hasMore: ranked.hasMore, taste, sources };
}

/** For-you keeps the existing feed; this only labels each card with its shelf and a "why you" line. */
export function labelForYou(res: ExploreResponse, offset = 0): ShelfResponse {
  const topics = res.taste.map((t) => t.topic);
  const papers = res.papers.slice(offset, offset + PAGE).map((p) => {
    const hit = matchedTopics(p, topics).taste[0];
    const why = hit ? `matches your '${hit}' interest` : p.isExploration ? "exploring outside your usual topics" : "close to papers you liked";
    return { ...p, shelf: "for-you" as const, reason: why };
  });
  return { ...res, shelf: "for-you", papers, hasMore: offset + PAGE < res.papers.length };
}
