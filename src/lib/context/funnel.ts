/**
 * Four-stage context funnel with a hard token ceiling:
 * 1 metadata/partition filter -> 2 BM25 over chunks + 1-hop wikilink expansion
 * -> 3 novelty dedup + budgeted salience packing -> 4 recoverability check (one relaxed retry).
 */
import { RECOVERABILITY_TARGET, type ContextTelemetry, type VaultNote } from "../types";
import { envInt } from "../fsio";
import { expandAliases } from "./aliases";
import { shingleJaccard, tokenize } from "./bm25";
import { indexDocs, searchIndex, warmed, type DocEntry } from "./indexCache";
import { criticalItems, packChunks, recoverability, type PackedChunk, type ScoredChunk } from "./pack";

export interface FunnelDoc {
  slug: string; title: string; tags: string[]; text: string; validUntil: string | null; links: string[];
  /** Source-type weight on BM25 scores (compiled wiki concept pages > papers). Default 1. */
  boost?: number;
}

export interface FunnelOptions {
  budget?: number;
  historical?: boolean;
  slugs?: string[];
  stage2K?: number;
  graphExpand?: boolean;
  /** Expand the query with concept aliases ("RAG" also searches "retrieval-augmented generation"). Default true. */
  aliases?: boolean;
}

export interface FunnelResult { pack: PackedChunk[]; telemetry: ContextTelemetry }

const DUP_JACCARD = 0.6;
const CRITICAL_TOP = 3;
const MAX_EXPANSION = 3;

export const noteToDoc = (n: VaultNote): FunnelDoc => ({
  slug: n.slug, title: n.title, tags: n.tags, text: `${n.title}. ${n.summary}\n${n.body}`, validUntil: n.validUntil, links: [...n.links, ...n.backlinks],
});

function stage1(docs: FunnelDoc[], query: string, opts: FunnelOptions, entry: (d: FunnelDoc) => DocEntry) {
  const scoped = opts.slugs?.length ? docs.filter((d) => opts.slugs?.includes(d.slug)) : docs;
  const valid = scoped.filter((d) => opts.historical || d.validUntil === null);
  const q = new Set(tokenize(query));
  // Term-shard prefilter on cheap metadata (title + tags); fall back to all valid docs if too narrow.
  const shard = valid.filter((d) => [...entry(d).meta].some((t) => q.has(t)));
  return { valid, kept: shard.length >= 2 ? shard : valid, expired: scoped.length - valid.length };
}

function dedup(chunks: ScoredChunk[], threshold: number): { kept: ScoredChunk[]; dropped: number } {
  const kept: ScoredChunk[] = [];
  for (const c of chunks) if (!kept.some((k) => shingleJaccard(k.text, c.text) > threshold)) kept.push(c);
  return { kept, dropped: chunks.length - kept.length };
}

export function runFunnel(rawQuery: string, docs: FunnelDoc[], opts: FunnelOptions = {}): FunnelResult {
  const started = performance.now();
  const query = opts.aliases === false ? rawQuery : expandAliases(rawQuery);
  const budget = opts.budget ?? envInt("KODA_MAX_CONTEXT_TOKENS", 2500);
  // Cached inverted index: only new/changed docs are re-chunked and re-tokenized (indexCache.ts).
  const entries = indexDocs(docs);
  const entryOf = new Map(docs.map((d, i) => [d, entries[i]]));
  const entry = (d: FunnelDoc) => entryOf.get(d) as DocEntry;
  const { valid, kept, expired } = stage1(docs, query, opts, entry);

  const keptEntries = kept.map(entry);
  const hits = searchIndex(query, keptEntries, opts.stage2K ?? 10);
  const boost = new Map(kept.map((d) => [d.slug, d.boost ?? 1]));
  let stage2: ScoredChunk[] = hits
    .map((h) => ({ ...h.chunk, score: h.score * (boost.get(h.chunk.slug) ?? 1) }))
    .sort((a, b) => b.score - a.score);
  if (!stage2.length) stage2 = keptEntries.flatMap((e) => warmed(e).chunks).slice(0, 4).map((c) => ({ ...c, score: 0.01 }));

  let graphExpanded = 0;
  if (opts.graphExpand !== false) {
    const have = new Set(stage2.map((c) => c.slug));
    const neighbours = [...new Set(valid.filter((d) => have.has(d.slug)).flatMap((d) => d.links))].filter((s) => !have.has(s));
    for (const slug of neighbours.slice(0, MAX_EXPANSION)) {
      const doc = valid.find((d) => d.slug === slug);
      if (!doc) continue;
      const first = warmed(entry(doc)).chunks[0];
      if (first) {
        stage2.push({ ...first, score: (stage2.at(-1)?.score ?? 0.01) * 0.5 });
        graphExpanded++;
      }
    }
  }

  const strict = dedup(stage2, DUP_JACCARD);
  const critical = criticalItems(strict.kept.slice(0, CRITICAL_TOP));
  let pack = packChunks(strict.kept, query, budget);
  let rec = recoverability(critical, pack);
  let retried = false;
  let dropped = strict.dropped;
  const used = pack.reduce((s, c) => s + c.tokens, 0);
  if (rec < RECOVERABILITY_TARGET && used < budget) {
    retried = true;
    const relaxed = dedup(stage2, 0.8);
    const retry = packChunks(relaxed.kept, query, budget, critical);
    const rec2 = recoverability(critical, retry);
    if (rec2 > rec) {
      pack = retry;
      rec = rec2;
      dropped = relaxed.dropped;
    }
  }

  const rawTokens = valid.reduce((s, d) => s + entry(d).rawTokens, 0);
  const packedTokens = pack.reduce((s, c) => s + c.tokens, 0);
  return {
    pack,
    telemetry: {
      totalDocs: docs.length,
      totalChunks: entries.reduce((s, e) => s + e.chunkCount, 0),
      stage1Kept: kept.length,
      stage2Kept: stage2.length,
      stage3Chunks: pack.length,
      graphExpanded,
      expiredPruned: expired,
      duplicatesDropped: dropped,
      rawTokens,
      packedTokens,
      tokenBudget: budget,
      compressionPct: rawTokens ? Number((100 * (1 - packedTokens / rawTokens)).toFixed(2)) : 0,
      recoverability: Number(rec.toFixed(3)),
      compactionRetried: retried,
      latencyMs: Number((performance.now() - started).toFixed(1)),
    },
  };
}
