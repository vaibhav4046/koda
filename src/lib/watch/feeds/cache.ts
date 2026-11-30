/** Shared 15-minute text cache + sanitizer for the web feeds (blogs, Hacker News, OpenReview). */
import type { Paper } from "../../types";
import { QUARANTINE_RISK } from "../../safety/policy";
import { sanitizeUntrusted } from "../../safety/sanitizer";
import { fetchWithRetry } from "../http";

export type FeedHealth = "live" | "cached" | "failed";

const CACHE_TTL_MS = 15 * 60_000;
const TIMEOUT_MS = 6_000;
const store = globalThis as typeof globalThis & { __kodaFeeds?: Map<string, { at: number; body: string }> };
const cache = (store.__kodaFeeds ??= new Map());

export async function getCachedText(url: string, signal?: AbortSignal): Promise<{ body: string; cached: boolean }> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return { body: hit.body, cached: true };
  const res = await fetchWithRetry(url, { signal, retries: 1, timeoutMs: TIMEOUT_MS });
  const body = await res.text();
  cache.set(url, { at: Date.now(), body });
  return { body, cached: false };
}

const ENTITIES: Record<string, string> = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&amp;": "&", "&nbsp;": " " };

/** CDATA unwrap, HTML tag strip, entity decode, whitespace collapse. */
export function plainText(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:quot|#39|apos|amp|nbsp);/g, (e) => ENTITIES[e])
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

/** Run title + abstract through the injection sanitizer; null when quarantined. */
export function sanitizePaper(p: Paper, label: string): Paper | null {
  const checked = sanitizeUntrusted(`${p.title}\n${p.abstract}`, label);
  if (checked.riskScore >= QUARANTINE_RISK) return null;
  const [title, ...rest] = checked.cleanText.split("\n");
  return { ...p, title: title.trim(), abstract: rest.join(" ").trim() };
}

export const arxivIdOf = (url: string): string | undefined => /arxiv\.org\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5})/.exec(url)?.[1];

export const hostOf = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};
