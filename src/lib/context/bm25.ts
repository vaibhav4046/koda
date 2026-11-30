/** Tokenizer, sparse term vectors and a small Okapi BM25 index. */

const STOP = new Set(
  "a an and are as at be been but by can could did do does for from had has have how i if in into is it its may more most no not of on or our so such than that the their them then there these they this those to was we were what when where which while who why will with would you your about also using use used via".split(" "),
);

/** Hyphenated terms are kept whole ("long-context") and also split into their parts. */
export function tokenize(text: string): string[] {
  const raw = text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}-]*[\p{L}\p{N}]|[\p{L}\p{N}]/gu) ?? [];
  return raw.flatMap((t) => (t.includes("-") ? [t, ...t.split("-")] : [t])).filter((t) => t.length > 1 && !STOP.has(t));
}

export type SparseVec = Record<string, number>;

export function termVector(text: string): SparseVec {
  const v: SparseVec = {};
  for (const t of tokenize(text)) v[t] = (v[t] ?? 0) + 1;
  const norm = Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0)) || 1;
  for (const k of Object.keys(v)) v[k] /= norm;
  return v;
}

export function cosine(a: SparseVec, b: SparseVec): number {
  const [small, big] = Object.keys(a).length < Object.keys(b).length ? [a, b] : [b, a];
  let dot = 0;
  for (const [k, x] of Object.entries(small)) dot += x * (big[k] ?? 0);
  const na = Math.sqrt(Object.values(a).reduce((s, x) => s + x * x, 0));
  const nb = Math.sqrt(Object.values(b).reduce((s, x) => s + x * x, 0));
  return na && nb ? dot / (na * nb) : 0;
}

export interface Bm25Doc { id: string; text: string }

export class Bm25 {
  private readonly tf: Map<string, number>[] = [];
  private readonly lens: number[] = [];
  private readonly df = new Map<string, number>();
  private readonly avgLen: number;

  constructor(private readonly docs: Bm25Doc[], private readonly k1 = 1.2, private readonly b = 0.75) {
    for (const d of docs) {
      const counts = new Map<string, number>();
      const toks = tokenize(d.text);
      for (const t of toks) counts.set(t, (counts.get(t) ?? 0) + 1);
      for (const t of counts.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      this.tf.push(counts);
      this.lens.push(toks.length);
    }
    this.avgLen = this.lens.reduce((s, x) => s + x, 0) / Math.max(1, docs.length);
  }

  search(query: string, k = 10): { id: string; score: number }[] {
    const terms = [...new Set(tokenize(query))];
    const n = this.docs.length;
    const scored: { id: string; score: number }[] = [];
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (const t of terms) {
        const f = this.tf[i].get(t);
        if (!f) continue;
        const df = this.df.get(t) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        s += idf * ((f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * this.lens[i]) / this.avgLen)));
      }
      if (s > 0) scored.push({ id: this.docs[i].id, score: s });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, k);
  }
}

/** Word-shingle Jaccard similarity, used for novelty/near-duplicate checks. */
export function shingleJaccard(a: string, b: string, size = 3): number {
  const sh = (s: string) => {
    const toks = tokenize(s);
    const out = new Set<string>();
    for (let i = 0; i + size <= toks.length; i++) out.add(toks.slice(i, i + size).join(" "));
    if (toks.length < size && toks.length) out.add(toks.join(" "));
    return out;
  };
  const A = sh(a);
  const B = sh(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}
