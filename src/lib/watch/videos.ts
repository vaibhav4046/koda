/**
 * Today's ranked videos: curated channels + channels the user follows (imported from their own Google Takeout
 * subscriptions.csv, no Google login), ranked by taste. Candidates live only in the 15-minute feed cache;
 * nothing reaches the vault until the user saves a video (normal like/feedback path) or adds a transcript.
 */
import type { Paper } from "../types";
import { cosine, termVector, tokenize } from "../context/bm25";
import { loadProfile, paperText, tasteTopics } from "../context/cognition";
import { p, readJson, writeJson } from "../fsio";
import { listNotes } from "../vault/obsidian";
import { YOUTUBE_CHANNELS, fetchYouTube, type YouTubeChannel } from "./feeds/youtube";
import type { FeedHealth } from "./feeds/cache";

export interface RankedVideo extends Paper { channel: string; why: string; score: number }

const MAX_FOLLOWS = 60;
const TOP = 12;
const DAY = 86_400_000;
const followsFile = (): string => p(".koda", "youtube-follows.json");

export const listFollows = (): YouTubeChannel[] => readJson<YouTubeChannel[]>(followsFile(), []);

/** Takeout subscriptions.csv: header "Channel Id,Channel Url,Channel Title". Throws on anything else. */
export function parseSubscriptionsCsv(csv: string): YouTubeChannel[] {
  const lines = csv.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  if (!/channel id/i.test(lines[0] ?? "")) throw new Error("expected Takeout subscriptions.csv (Channel Id, Channel Url, Channel Title)");
  return lines.slice(1).flatMap((line) => {
    const [id, , ...title] = line.split(",");
    const name = title.join(",").replace(/^"|"$/g, "").trim();
    return /^UC[\w-]{22}$/.test(id?.trim() ?? "") && name ? [{ id: id.trim(), name: name.slice(0, 120) }] : [];
  }).slice(0, MAX_FOLLOWS);
}

export function saveFollows(channels: YouTubeChannel[]): YouTubeChannel[] {
  const merged = [...new Map([...listFollows(), ...channels].map((c) => [c.id, c])).values()].slice(0, MAX_FOLLOWS);
  writeJson(followsFile(), merged);
  return merged;
}

function rank(papers: Paper[], topics: string[]): RankedVideo[] {
  const taste = termVector(topics.join(" "));
  const seen = new Set<string>();
  return papers.flatMap((v) => {
    if (seen.has(v.id)) return [];
    seen.add(v.id);
    const words = new Set(tokenize(`${v.title} ${v.abstract}`));
    const hit = topics.find((t) => tokenize(t).some((w) => words.has(w))); // strongest taste topic first
    const ageDays = (Date.now() - (Date.parse(v.publishedAt) || 0)) / DAY;
    const score = cosine(termVector(paperText(v)), taste) + (hit ? 0.2 : 0) + 0.15 * Math.max(0, 1 - ageDays / 14) + 0.01 * Math.log1p(v.upvotes);
    const channel = v.authors[0] ?? "YouTube";
    const why = hit ? `Matches your topic "${hit}"` : ageDays < 3 ? `New from ${channel} this week` : `From ${channel}, a channel you follow`;
    return [{ ...v, channel, why, score }];
  }).sort((a, b) => b.score - a.score);
}

export async function getRankedVideos(signal?: AbortSignal): Promise<{ videos: RankedVideo[]; health: FeedHealth; follows: number }> {
  const topics = tasteTopics(loadProfile(), listNotes(), 6).map((t) => t.topic);
  const follows = listFollows();
  const channels = [...new Map([...YOUTUBE_CHANNELS, ...follows].map((c) => [c.id, c])).values()];
  const { papers, health } = await fetchYouTube(topics, signal, channels);
  return { videos: rank(papers, topics).slice(0, TOP), health, follows: follows.length };
}

/** Resolve a video id against the current candidates (so the client can never file arbitrary data). */
export async function findVideo(id: string, signal?: AbortSignal): Promise<RankedVideo | null> {
  return (await getRankedVideos(signal)).videos.find((v) => v.id === id) ?? null;
}
