/**
 * YouTube discovery through official, documented surfaces only: public channel Atom feeds
 * (youtube.com/feeds/videos.xml?channel_id=...) and, when YOUTUBE_API_KEY is set, the YouTube Data API v3
 * search endpoint. No page scraping, no caption endpoints, no media downloads.
 * Every channel id below returned a feed with curl on 2026-11-30.
 */
import type { Paper } from "../../types";
import { fetchWithRetry } from "../http";
import { getCachedText, plainText, sanitizePaper, type FeedHealth } from "./cache";

export interface YouTubeChannel { name: string; id: string }

export const YOUTUBE_CHANNELS: YouTubeChannel[] = [
  { name: "Andrej Karpathy", id: "UCXUPKJO5MZQN11PqgIvyuvQ" },
  { name: "Yannic Kilcher", id: "UCZHmQk67mSJgfCCTn7xBfew" },
  { name: "Two Minute Papers", id: "UCbfYPyITQ-7l4upoX8nvctg" },
  { name: "AI Explained", id: "UCNJ1Ymd5yFuUPtn21xtRbbw" },
  { name: "Stanford Online", id: "UCBa5G_ESCn8Yd4vw5U-gIcg" },
  { name: "MIT OpenCourseWare", id: "UCEBb1b_L6zDS3xTUrIALZOw" },
  { name: "3Blue1Brown", id: "UCYO_jab_esuFRV4b17AJtAw" },
  { name: "Jeremy Howard", id: "UCX7Y2qWriXpqocG97SFW2OQ" },
  { name: "Machine Learning Street Talk", id: "UCMLtBahI5DMrt0NPvDSoIRQ" },
  { name: "Welch Labs", id: "UConVfxXodg78Tzh5nNu85Ew" },
];

const PER_CHANNEL = 6;
const ABSTRACT_CHARS = 600;
const API_TIMEOUT_MS = 6_000;
const API_CACHE_MS = 15 * 60_000;

export const feedUrl = (channelId: string): string => `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
export const watchUrl = (videoId: string): string => `https://www.youtube.com/watch?v=${videoId}`;

const pick = (block: string, tag: string): string => block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
const attr = (block: string, tag: string, name: string): string | undefined =>
  block.match(new RegExp(`<${tag}\\b[^>]*\\b${name}=["']([^"']+)["']`))?.[1];

function videoPaper(v: { id: string; title: string; description: string; channel: string; publishedAt: string; views: number; thumb?: string }): Paper | null {
  if (!/^[\w-]{6,20}$/.test(v.id) || !v.title) return null;
  return sanitizePaper({
    id: `youtube:${v.id}`,
    title: v.title,
    abstract: v.description.slice(0, ABSTRACT_CHARS),
    authors: [v.channel],
    publishedAt: v.publishedAt,
    tags: ["video", v.channel.toLowerCase()],
    upvotes: v.views,
    url: watchUrl(v.id),
    source: "youtube",
    thumbnailUrl: v.thumb && /^https:\/\/i\d?\.ytimg\.com\//.test(v.thumb) ? v.thumb : undefined,
  }, `youtube:${v.channel}`);
}

/** Parse a channel Atom feed: yt:videoId, title, published, media:group (description, thumbnail, statistics views). */
export function parseYouTubeFeed(xml: string, fallbackChannel = "YouTube", limit = PER_CHANNEL): Paper[] {
  const channel = plainText(pick(xml.split(/<entry[\s>]/)[0], "title")) || fallbackChannel;
  return xml.split(/<entry[\s>]/).slice(1, limit + 1).flatMap((block) => {
    const group = pick(block, "media:group");
    const parsed = Date.parse(plainText(pick(block, "published")));
    const paper = videoPaper({
      id: plainText(pick(block, "yt:videoId")),
      title: plainText(pick(block, "title")),
      description: plainText(pick(group, "media:description")),
      channel: plainText(pick(pick(block, "author"), "name")) || channel,
      publishedAt: Number.isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString(),
      views: Number(attr(group, "media:statistics", "views") ?? 0) || 0,
      thumb: attr(group, "media:thumbnail", "url"),
    });
    return paper ? [paper] : [];
  });
}

interface ApiItem { id?: { videoId?: string }; snippet?: { title?: string; description?: string; channelTitle?: string; publishedAt?: string; thumbnails?: { high?: { url?: string } } } }

const store = globalThis as typeof globalThis & { __kodaYtApi?: Map<string, { at: number; papers: Paper[] }> };
const apiCache = (store.__kodaYtApi ??= new Map());

/** Optional topic search via the official Data API v3 (free quota). Returns [] silently without a key. */
export async function searchYouTubeApi(query: string, signal?: AbortSignal): Promise<Paper[]> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key || !query.trim()) return [];
  const hit = apiCache.get(query);
  if (hit && Date.now() - hit.at < API_CACHE_MS) return hit.papers;
  const params = new URLSearchParams({ part: "snippet", type: "video", maxResults: "8", order: "relevance", q: query, key });
  try {
    const res = await fetchWithRetry(`https://www.googleapis.com/youtube/v3/search?${params}`, { signal, retries: 0, timeoutMs: API_TIMEOUT_MS });
    const data = (await res.json()) as { items?: ApiItem[] };
    const papers = (data.items ?? []).flatMap((it) => {
      const s = it.snippet;
      const p = s && it.id?.videoId ? videoPaper({
        id: it.id.videoId, title: plainText(s.title ?? ""), description: plainText(s.description ?? ""), channel: s.channelTitle ?? "YouTube",
        publishedAt: s.publishedAt ?? new Date().toISOString(), views: 0, thumb: s.thumbnails?.high?.url,
      }) : null;
      return p ? [p] : [];
    });
    apiCache.set(query, { at: Date.now(), papers });
    return papers;
  } catch {
    return []; // optional source: a failed or over-quota search never sinks the channel feeds
  }
}

/** Every curated channel concurrently (15-min text cache), plus the optional API search for the top topic. */
export async function fetchYouTube(topics: string[], signal?: AbortSignal, channels = YOUTUBE_CHANNELS): Promise<{ papers: Paper[]; health: FeedHealth }> {
  const settled = await Promise.allSettled(channels.map(async (c) => {
    const { body, cached } = await getCachedText(feedUrl(c.id), signal);
    return { papers: parseYouTubeFeed(body, c.name), cached };
  }));
  const ok = settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const api = await searchYouTubeApi(topics[0] ?? "", signal);
  const health: FeedHealth = ok.length === 0 ? "failed" : ok.every((r) => r.cached) ? "cached" : "live";
  return { papers: [...ok.flatMap((r) => r.papers), ...api], health };
}
