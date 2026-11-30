/** Chunking, sentence-salience packing under a hard token budget, and recoverability scoring. */
import { approxTokens } from "../fsio";
import { tokenize } from "./bm25";

export interface Chunk { id: string; slug: string; title: string; text: string; /** Precomputed approxTokens(text) (indexCache LUT). */ tokens?: number }
export interface ScoredChunk extends Chunk { score: number }
export interface PackedChunk extends ScoredChunk { tokens: number; trimmed: boolean }

const CHUNK_WORDS = 120;

export function chunkText(slug: string, title: string, text: string): Chunk[] {
  const words = text.replace(/^---[\s\S]*?---/, "").split(/\s+/).filter(Boolean);
  const out: Chunk[] = [];
  for (let i = 0; i < words.length; i += CHUNK_WORDS) {
    out.push({ id: `${slug}#${out.length}`, slug, title, text: words.slice(i, i + CHUNK_WORDS).join(" ") });
  }
  return out;
}

export const chunkCount = (text: string): number => Math.ceil(text.split(/\s+/).filter(Boolean).length / CHUNK_WORDS);

const sentences = (text: string): string[] => text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];

/** Entities (capitalised words, acronyms), numbers and source ids we must not silently lose. */
export function criticalItems(chunks: Chunk[]): Set<string> {
  const out = new Set<string>();
  for (const c of chunks) {
    out.add(c.id);
    for (const m of c.text.matchAll(/\b\d+(?:\.\d+)?%?|\b[A-Z][a-zA-Z0-9]*[A-Z0-9][a-zA-Z0-9-]*\b|\b[A-Z][a-z]{3,}(?:-[A-Z][a-z]+)?\b/g)) out.add(m[0]);
  }
  return out;
}

export function recoverability(critical: Set<string>, pack: PackedChunk[]): number {
  if (!critical.size) return 1;
  const ids = new Set(pack.map((c) => c.id));
  const text = pack.map((c) => c.text).join(" ");
  let kept = 0;
  for (const item of critical) if (ids.has(item) || (!item.includes("#") && text.includes(item))) kept++;
  return kept / critical.size;
}

function salience(sentence: string, qTerms: Set<string>, protect: Set<string>): number {
  let s = 0;
  for (const t of tokenize(sentence)) if (qTerms.has(t)) s += 1;
  for (const item of protect) if (!item.includes("#") && sentence.includes(item)) s += 2;
  if (/\d/.test(sentence)) s += 0.5;
  return s;
}

/** Greedy pack: whole chunks while they fit, then the most salient sentences of the rest. */
export function packChunks(chunks: ScoredChunk[], query: string, budget: number, protect = new Set<string>()): PackedChunk[] {
  const qTerms = new Set(tokenize(query));
  const out: PackedChunk[] = [];
  let used = 0;
  for (const c of chunks) {
    const remaining = budget - used;
    if (remaining <= 8) break;
    const tokens = c.tokens ?? approxTokens(c.text);
    if (tokens <= remaining) {
      out.push({ ...c, tokens, trimmed: false });
      used += tokens;
      continue;
    }
    const ranked = sentences(c.text)
      .map((s, i) => ({ s, i, score: salience(s, qTerms, protect) }))
      .sort((a, b) => b.score - a.score);
    const picked: typeof ranked = [];
    let t = 0;
    for (const r of ranked) {
      const cost = approxTokens(r.s) + 1;
      if (r.score <= 0 || t + cost > remaining) continue;
      picked.push(r);
      t += cost;
    }
    if (!picked.length) continue;
    const text = picked.sort((a, b) => a.i - b.i).map((r) => r.s).join(" ");
    const tok = approxTokens(text);
    out.push({ ...c, text, tokens: tok, trimmed: true });
    used += tok;
  }
  return out;
}
