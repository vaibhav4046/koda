/**
 * Operator bulk preload: pure selection + note composition (no network, no writes).
 * scripts/preload-library.ts fetches the pool and does the gated, audited writes.
 */
import type { Paper, VaultNote } from "../types";
import { termVector, tokenize, type SparseVec } from "../context/bm25";
import { paperText, type Profile } from "../context/cognition";
import { dedupeKey } from "../watch/candidates";
import { rankContext } from "../watch/recommender";
import { scoreCandidate } from "../watch/ranker";
import { composeNote, extractiveSections, relatedNotes } from "../agents/scribe";
import { slugify, type NewNote } from "../vault/obsidian";

export const DEFAULT_TOPICS = ["retrieval-augmented generation", "long context", "LLM agents", "memory", "evaluation", "reasoning"];
export const PRELOAD_TAG = "preloaded";
const CLASSIC_SLOTS = 6;

export interface PreloadPick { paper: Paper; topic: string; score: number }

const normTitle = (t: string): string => t.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Drops papers already in the vault (arxivId, doi or title) and duplicates within the pool. */
export function dedupeAgainstVault(pool: Paper[], notes: Pick<VaultNote, "arxivId" | "doi" | "title" | "slug">[]): Paper[] {
  const known = new Set<string>();
  for (const n of notes) {
    if (n.arxivId) known.add(`a:${n.arxivId}`);
    if (n.doi) known.add(`d:${n.doi.toLowerCase()}`);
    known.add(`t:${normTitle(n.title)}`);
    known.add(`s:${n.slug}`);
  }
  const out: Paper[] = [];
  const seen = new Set<string>();
  for (const p of pool) {
    const keys = [p.arxivId && `a:${p.arxivId}`, p.doi && `d:${p.doi.toLowerCase()}`, `t:${normTitle(p.title)}`, `s:${slugify(p.title)}`].filter(Boolean) as string[];
    if (keys.some((k) => known.has(k)) || seen.has(dedupeKey(p)) || !p.abstract.trim()) continue;
    seen.add(dedupeKey(p));
    keys.forEach((k) => known.add(k));
    out.push(p);
  }
  return out;
}

/** Topic label = the taste topic sharing the most tokens with the paper (shelf grouping in the 3D library). */
export function topicFor(paper: Paper, topics: string[]): string {
  const words = new Set(tokenize(`${paper.title} ${paper.tags.join(" ")} ${paper.abstract.slice(0, 600)}`));
  let best = topics[0] ?? "general";
  let bestHits = 0;
  for (const t of topics) {
    const hits = tokenize(t).filter((w) => words.has(w)).length / Math.max(1, tokenize(t).length);
    if (hits > bestHits) [best, bestHits] = [t, hits];
  }
  return best;
}

const unit = (v: SparseVec): SparseVec => {
  const n = Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0)) || 1;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x / n]));
};

/** Ranks the deduped pool with the Explore scorer against taste + topics; reserves a few slots for OpenAlex classics. */
export function rankForPreload(pool: Paper[], profile: Profile, notes: VaultNote[], topics: string[]): PreloadPick[] {
  const base = rankContext(profile, notes, pool);
  const topicVec = unit(termVector(topics.join(" ")));
  const taste = unit(base.taste);
  const blended: SparseVec = { ...topicVec };
  for (const [k, x] of Object.entries(taste)) blended[k] = (blended[k] ?? 0) + x;
  const ctx = { ...base, taste: blended };
  const scored = dedupeAgainstVault(pool, notes)
    .map((paper) => scoreCandidate({ paper, vec: termVector(paperText(paper)), retriever: ["topic"] }, ctx))
    .map((s) => ({ paper: s.paper, topic: topicFor(s.paper, topics), score: Number(s.final.toFixed(3)) }))
    .sort((a, b) => b.score - a.score);
  const classics = scored.filter((s) => s.paper.source === "openalex").slice(0, CLASSIC_SLOTS);
  const rest = scored.filter((s) => !classics.includes(s));
  return [...classics, ...rest].sort((a, b) => b.score - a.score || (a.paper.source === "openalex" ? -1 : 1));
}

/** Top-2 existing notes by shared tags; BM25 over the vault fills in when no tags are shared. */
export function linksFor(paper: Paper, topic: string, notes: VaultNote[]): string[] {
  const mine = new Set([topic, ...paper.tags].map((t) => t.toLowerCase()));
  const byTags = notes
    .map((n) => ({ slug: n.slug, shared: n.tags.filter((t) => mine.has(t.toLowerCase()) && t !== PRELOAD_TAG).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 2)
    .map((x) => x.slug);
  return byTags.length >= 2 ? byTags : [...new Set([...byTags, ...relatedNotes(paper, notes)])].slice(0, 2);
}

/** Deterministic extractive note (no LLM). Frontmatter source stays the real origin; the body says who filed it. */
export function preloadNote(paper: Paper, topic: string, notes: VaultNote[], interests: string[]): NewNote {
  const note = composeNote(paper, extractiveSections(paper, interests), linksFor(paper, topic, notes), 1, "extractive");
  const origin = `> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from ${paper.source}${paper.url ? ` - ${paper.url}` : ""}`;
  const tags = [...new Set([topic.toLowerCase(), ...paper.tags.slice(0, 4).map((t) => t.toLowerCase()), PRELOAD_TAG])];
  return { ...note, tags, body: note.body.replace(/^> Filed by KODA.*$/m, origin) };
}
