/**
 * Cached per-doc inverted index for the funnel, kept on globalThis so it survives requests (and HMR).
 * Tiers: HOT (always resident, tiny): title/tag tokens + telemetry counts for every doc, so stage 1 never
 * re-tokenizes. WARM (byte-budgeted LRU, KODA_CACHE_MB, default 64): chunks with a token-count LUT,
 * postings term -> [chunkIdx, tf, ...] and chunk lengths. COLD: warm part evicted from memory only
 * (files are never touched); it is rebuilt from the doc text on next access.
 * Incremental: a doc is re-indexed only when its title, tags or text change.
 * BM25 df/avgLen are computed per query over the stage-1 survivors, so scores are bit-identical to
 * building a fresh Bm25 over those chunks (tests/indexCache.test.ts checks this).
 */
import { approxTokens, envInt } from "../fsio";
import { tokenize } from "./bm25";
import { chunkCount, chunkText, type Chunk } from "./pack";

export interface IndexedChunk extends Chunk { tokens: number }
export interface WarmPart { chunks: IndexedChunk[]; postings: Map<string, number[]>; lens: number[]; lenSum: number; bytes: number }

export interface DocEntry {
  slug: string; title: string; tagsKey: string; text: string;
  meta: Set<string>;
  chunkCount: number;
  rawTokens: number;
  warm: WarmPart | null;
}

interface IndexableDoc { slug: string; title: string; tags: string[]; text: string }
interface IndexState {
  fingerprint: string; docs: Map<string, DocEntry>; lru: Map<string, DocEntry>;
  warmBytes: number; built: number; warmHits: number; warmMisses: number; evictions: number;
}

// Tokenizer/chunker source is part of the key: an edited tokenizer (HMR) invalidates everything.
const FINGERPRINT = `${tokenize.toString()}|${chunkText.toString()}|${chunkCount.toString()}`;
const store = globalThis as typeof globalThis & { __kodaIndex?: IndexState };
const budgetBytes = (): number => envInt("KODA_CACHE_MB", 64) * 1024 * 1024;

function state(): IndexState {
  if (store.__kodaIndex?.fingerprint !== FINGERPRINT) {
    store.__kodaIndex = { fingerprint: FINGERPRINT, docs: new Map(), lru: new Map(), warmBytes: 0, built: 0, warmHits: 0, warmMisses: 0, evictions: 0 };
  }
  return store.__kodaIndex;
}

function buildWarm(e: DocEntry): WarmPart {
  const chunks = chunkText(e.slug, e.title, e.text).map((c) => ({ ...c, tokens: approxTokens(c.text) }));
  const postings = new Map<string, number[]>();
  const lens: number[] = [];
  let entries = 0;
  chunks.forEach((c, i) => {
    const toks = tokenize(c.text);
    lens.push(toks.length);
    const tf = new Map<string, number>();
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
    for (const [t, f] of tf) {
      const list = postings.get(t);
      if (list) list.push(i, f);
      else postings.set(t, [i, f]);
      entries++;
    }
  });
  // ponytail: byte estimate (chunk chars x2 + 16 B per posting pair + term keys), not a heap measurement.
  const bytes = chunks.reduce((s, c) => s + 2 * c.text.length, 0) + 16 * entries + 48 * postings.size;
  return { chunks, postings, lens, lenSum: lens.reduce((s, x) => s + x, 0), bytes };
}

/** Warm part of an entry (rebuilt if cold), marked most-recently-used; evicts LRU warm parts over budget. */
export function warmed(e: DocEntry): WarmPart {
  const s = state();
  if (e.warm) {
    s.warmHits++;
    s.lru.delete(e.slug);
  } else {
    s.warmMisses++;
    e.warm = buildWarm(e);
    s.warmBytes += e.warm.bytes;
  }
  s.lru.set(e.slug, e);
  const budget = budgetBytes();
  for (const [slug, old] of s.lru) {
    if (s.warmBytes <= budget || old === e) break;
    s.warmBytes -= old.warm?.bytes ?? 0;
    old.warm = null;
    s.lru.delete(slug);
    s.evictions++;
  }
  return e.warm;
}

function dropWarm(s: IndexState, e: DocEntry): void {
  s.warmBytes -= e.warm?.bytes ?? 0;
  s.lru.delete(e.slug);
}

/** Hot entry for each doc (same order). Only new or changed docs are (re)indexed. */
export function indexDocs(docs: IndexableDoc[]): DocEntry[] {
  const s = state();
  return docs.map((d) => {
    const tagsKey = d.tags.join("\u0001");
    const hit = s.docs.get(d.slug);
    if (hit && hit.text === d.text && hit.title === d.title && hit.tagsKey === tagsKey) return hit;
    if (hit) dropWarm(s, hit);
    const entry: DocEntry = {
      slug: d.slug, title: d.title, tagsKey, text: d.text,
      meta: new Set(tokenize(`${d.title} ${d.tags.join(" ")}`)),
      chunkCount: chunkCount(d.text), rawTokens: approxTokens(d.text), warm: null,
    };
    s.docs.set(d.slug, entry);
    s.built++;
    return entry;
  });
}

/** Drop entries for slugs no longer in the corpus (deleted notes). Memory only. */
export function pruneIndex(liveSlugs: Iterable<string>): number {
  const live = new Set(liveSlugs);
  const s = state();
  let removed = 0;
  for (const [slug, e] of [...s.docs]) {
    if (live.has(slug)) continue;
    dropWarm(s, e);
    s.docs.delete(slug);
    removed++;
  }
  return removed;
}

export interface IndexStats { hot: number; warm: number; cold: number; warmBytes: number; budgetBytes: number; built: number; warmHitRate: number | null; evictions: number }
export function indexStats(): IndexStats {
  const s = state();
  const lookups = s.warmHits + s.warmMisses;
  return {
    hot: s.docs.size, warm: s.lru.size, cold: s.docs.size - s.lru.size, warmBytes: s.warmBytes, budgetBytes: budgetBytes(),
    built: s.built, warmHitRate: lookups ? Number((s.warmHits / lookups).toFixed(3)) : null, evictions: s.evictions,
  };
}
export const resetIndex = (): void => { store.__kodaIndex = undefined; };

/** Okapi BM25 over the chunks of `kept` (df, N and avgLen from that subset, like `new Bm25(chunks)`). */
export function searchIndex(query: string, kept: DocEntry[], k = 10, k1 = 1.2, b = 0.75): { chunk: IndexedChunk; score: number }[] {
  const starts: number[] = [];
  let n = 0;
  let lenTotal = 0;
  const parts = kept.map(warmed);
  for (const w of parts) {
    starts.push(n);
    n += w.chunks.length;
    lenTotal += w.lenSum;
  }
  const avgLen = lenTotal / Math.max(1, n);
  const scores = new Map<number, number>();
  for (const t of new Set(tokenize(query))) {
    let df = 0;
    for (const w of parts) df += (w.postings.get(t)?.length ?? 0) / 2;
    if (!df) continue;
    const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
    parts.forEach((w, r) => {
      const list = w.postings.get(t);
      if (!list) return;
      for (let j = 0; j < list.length; j += 2) {
        const i = list[j];
        const f = list[j + 1];
        const g = starts[r] + i;
        scores.set(g, (scores.get(g) ?? 0) + idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * w.lens[i]) / avgLen))));
      }
    });
  }
  const top = [...scores].filter(([, s]) => s > 0).sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, k);
  return top.map(([g, score]) => {
    let r = starts.length - 1;
    while (starts[r] > g) r--;
    return { chunk: parts[r].chunks[g - starts[r]], score };
  });
}
