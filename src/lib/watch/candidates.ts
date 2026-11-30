/**
 * Multi-source candidate generation, after the published two-stage designs: YouTube DNN candidate
 * generation (Covington et al., RecSys 2016) and Instagram Explore's seed-based retrieval (Meta AI blog, 2019).
 * Each retriever labels what it surfaced so the UI can say why a card is there.
 */
import type { Paper } from "../types";
import { cosine, termVector, tokenize, type SparseVec } from "../context/bm25";
import { paperText } from "../context/cognition";

export type Retriever = "taste-neighbors" | "topic" | "trending" | "fresh" | "exploration";

export interface Candidate { paper: Paper; vec: SparseVec; retriever: Retriever[] }

export interface CandidateInputs {
  papers: Paper[];
  seeds: SparseVec[]; // liked + filed items ("more like what you liked")
  interestTopics: string[]; // harness/profile topics (Discover-style interests)
  perRetriever?: number;
}

const DAY = 86_400_000;
const NEIGHBOR_MIN = 0.08;

export function dedupeKey(p: Paper): string {
  return p.arxivId ?? p.doi?.toLowerCase() ?? p.title.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function generateCandidates({ papers, seeds, interestTopics, perRetriever = 40 }: CandidateInputs): Candidate[] {
  const pool = new Map<string, Candidate>();
  for (const paper of papers) {
    const key = dedupeKey(paper);
    if (!pool.has(key)) pool.set(key, { paper, vec: termVector(paperText(paper)), retriever: [] });
  }
  const all = [...pool.values()];
  const tag = (list: Candidate[], r: Retriever) => list.slice(0, perRetriever).forEach((c) => c.retriever.push(r));

  const neighbor = (c: Candidate) => Math.max(0, ...seeds.map((s) => cosine(c.vec, s)));
  tag(all.map((c) => ({ c, s: neighbor(c) })).filter((x) => x.s >= NEIGHBOR_MIN).sort((a, b) => b.s - a.s).map((x) => x.c), "taste-neighbors");

  const topics = new Set(interestTopics.flatMap((t) => tokenize(t)));
  const topicHits = (c: Candidate) => tokenize(`${c.paper.tags.join(" ")} ${c.paper.title}`).filter((t) => topics.has(t)).length;
  tag(all.filter((c) => topicHits(c) > 0).sort((a, b) => topicHits(b) - topicHits(a)), "topic");

  tag([...all].sort((a, b) => b.paper.upvotes - a.paper.upvotes).filter((c) => c.paper.upvotes > 0), "trending");

  const age = (c: Candidate) => Date.now() - (Date.parse(c.paper.publishedAt) || 0);
  tag([...all].sort((a, b) => age(a) - age(b)).filter((c) => age(c) < 14 * DAY), "fresh");

  // Exploration: items no other retriever picked, so the feed can still discover new interests.
  tag(all.filter((c) => c.retriever.length === 0), "exploration");
  return all.filter((c) => c.retriever.length > 0);
}
