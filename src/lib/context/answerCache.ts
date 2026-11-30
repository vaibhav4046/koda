/**
 * Answer cache: LRU (200 entries, 10 min TTL) keyed by (normalized question, pack content hash, provider).
 * The pack hash covers every packed chunk id + text, so any change to retrieved evidence is a miss.
 * Map insertion order is the LRU order; kept on globalThis so it survives requests.
 */
import { createHash } from "node:crypto";
import type { PackedChunk } from "./pack";

export const ANSWER_CACHE_SIZE = 200;
export const ANSWER_CACHE_TTL_MS = 10 * 60_000;

interface Entry<T> { value: T; at: number }
interface CacheState { map: Map<string, Entry<unknown>>; hits: number; misses: number }

const store = globalThis as typeof globalThis & { __kodaAnswerCache?: CacheState };
const state = (): CacheState => (store.__kodaAnswerCache ??= { map: new Map(), hits: 0, misses: 0 });

export const normalizeQuestion = (q: string): string => q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export const packHash = (pack: Pick<PackedChunk, "id" | "text">[]): string =>
  createHash("sha256").update(pack.map((c) => `${c.id}\u0000${c.text}`).join("\u0001")).digest("hex").slice(0, 16);

export const answerKey = (question: string, pack: Pick<PackedChunk, "id" | "text">[], provider: string): string =>
  `${provider}|${packHash(pack)}|${normalizeQuestion(question)}`;

export function getCachedAnswer<T>(key: string, now = Date.now()): T | undefined {
  const s = state();
  const hit = s.map.get(key);
  if (!hit || now - hit.at > ANSWER_CACHE_TTL_MS) {
    if (hit) s.map.delete(key);
    s.misses++;
    return undefined;
  }
  s.map.delete(key);
  s.map.set(key, hit); // refresh recency
  s.hits++;
  return hit.value as T;
}

export function setCachedAnswer<T>(key: string, value: T, now = Date.now()): void {
  const s = state();
  s.map.delete(key);
  s.map.set(key, { value, at: now });
  while (s.map.size > ANSWER_CACHE_SIZE) s.map.delete(s.map.keys().next().value as string);
}

/** Wrap the LLM step: returns the cached answer for the same question + evidence + provider, else computes and stores it. */
export async function cachedAnswer<T>(question: string, pack: Pick<PackedChunk, "id" | "text">[], provider: string, compute: () => Promise<T>): Promise<{ value: T; cached: boolean }> {
  const key = answerKey(question, pack, provider);
  const hit = getCachedAnswer<T>(key);
  if (hit !== undefined) return { value: hit, cached: true };
  const value = await compute();
  setCachedAnswer(key, value);
  return { value, cached: false };
}

export const answerCacheStats = (): { size: number; hits: number; misses: number } => {
  const s = state();
  return { size: s.map.size, hits: s.hits, misses: s.misses };
};
export const clearAnswerCache = (): void => { store.__kodaAnswerCache = undefined; };
