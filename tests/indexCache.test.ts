import { beforeEach, describe, expect, it } from "vitest";
import { Bm25 } from "../src/lib/context/bm25";
import { indexDocs, indexStats, resetIndex, searchIndex, warmed } from "../src/lib/context/indexCache";
import { chunkText } from "../src/lib/context/pack";

const VOCAB = "attention retrieval memory long-context compression transformer sparse dense agent rag cache token".split(" ");
let seed = 7;
const rand = () => ((seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648);
const words = (n: number) => Array.from({ length: n }, () => VOCAB[Math.floor(rand() * VOCAB.length)]).join(" ");
const doc = (i: number, n = 300) => ({ slug: `d${i}`, title: `Doc ${i}`, tags: [VOCAB[i % VOCAB.length]], text: words(n) });

/** Reference: the funnel's old per-query path (chunk, then a fresh Bm25 over the subset). */
function reference(query: string, docs: ReturnType<typeof doc>[], k: number) {
  const chunks = docs.flatMap((d) => chunkText(d.slug, d.title, d.text));
  return new Bm25(chunks).search(query, k);
}

describe("indexCache", () => {
  beforeEach(() => resetIndex());

  it("scores are identical to a fresh Bm25 over the same subset", () => {
    const docs = Array.from({ length: 40 }, (_, i) => doc(i));
    const entries = indexDocs(docs);
    for (const q of ["attention memory", "rag cache token", "long-context compression", "nothing-here"]) {
      const subset = [0, 3, 7, 11, 19, 30].map((i) => docs[i]);
      const got = searchIndex(q, subset.map((d) => entries[docs.indexOf(d)]), 15).map((h) => ({ id: h.chunk.id, score: h.score }));
      expect(got).toEqual(reference(q, subset, 15));
    }
  });

  it("incremental add/update equals a full rebuild", () => {
    const docs = Array.from({ length: 30 }, (_, i) => doc(i));
    indexDocs(docs);
    const updated = docs.map((d, i) => (i % 7 === 0 ? { ...d, text: `${d.text} sparse sparse agent` } : d));
    const grown = [...updated, doc(100), doc(101)];
    const builtBefore = indexStats().built;
    const incremental = indexDocs(grown);
    expect(indexStats().built - builtBefore).toBe(5 + 2); // 5 changed (0,7,14,21,28) + 2 new; the rest reused
    const incHits = searchIndex("sparse agent memory", incremental, 20);
    resetIndex();
    const full = indexDocs(grown);
    expect(searchIndex("sparse agent memory", full, 20)).toEqual(incHits);
    expect(incHits.map((h) => ({ id: h.chunk.id, score: h.score }))).toEqual(reference("sparse agent memory", grown, 20));
  });

  it("evicts warm parts over the byte budget (memory only) and rebuilds them identically on access", () => {
    process.env.KODA_CACHE_MB = "1";
    try {
      const docs = Array.from({ length: 60 }, (_, i) => doc(i, 2000));
      const entries = indexDocs(docs);
      const first = searchIndex("attention memory", entries.slice(0, 3), 10);
      for (const e of entries) warmed(e);
      const st = indexStats();
      expect(st.warmBytes).toBeLessThanOrEqual(st.budgetBytes);
      expect(st.cold).toBeGreaterThan(0);
      expect(entries[0].warm).toBeNull();
      expect(searchIndex("attention memory", entries.slice(0, 3), 10)).toEqual(first);
    } finally {
      delete process.env.KODA_CACHE_MB;
    }
  });

  it("precomputes per-chunk token counts", () => {
    const [e] = indexDocs([doc(1, 500)]);
    expect(warmed(e).chunks.every((c) => c.tokens === Math.ceil(c.text.length / 4))).toBe(true);
  });
});
