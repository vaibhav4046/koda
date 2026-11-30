/**
 * RSS 2.0 / Atom reader for a curated list of technical blogs with official public feeds.
 * Regex-based like the arXiv parser (no DOM). Every URL below was checked with curl on 2026-11-30.
 */
import type { Paper } from "../../types";
import { arxivIdOf, getCachedText, plainText, sanitizePaper, type FeedHealth } from "./cache";

export interface BlogFeed { name: string; url: string }

export const BLOG_FEEDS: BlogFeed[] = [
  { name: "Hugging Face", url: "https://huggingface.co/blog/feed.xml" },
  { name: "Google Research", url: "https://research.google/blog/rss/" },
  { name: "BAIR", url: "https://bair.berkeley.edu/blog/feed.xml" },
  { name: "Lil'Log", url: "https://lilianweng.github.io/index.xml" },
  { name: "Ahead of AI", url: "https://magazine.sebastianraschka.com/feed" },
  { name: "The Gradient", url: "https://thegradient.pub/rss/" },
  { name: "Simon Willison", url: "https://simonwillison.net/atom/everything/" },
  { name: "Chip Huyen", url: "https://huyenchip.com/feed.xml" },
  { name: "Eugene Yan", url: "https://eugeneyan.com/rss/" },
  { name: "Jay Alammar", url: "https://jalammar.github.io/feed.xml" },
];

const PER_FEED = 8;
const ABSTRACT_CHARS = 600;

const pick = (block: string, tag: string): string => block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";

/** Atom <link href> (prefers rel="alternate"), RSS <link>text</link>. */
function linkOf(block: string): string {
  const atom = [...block.matchAll(/<link\b([^>]*)\/?>/g)].map((m) => m[1]);
  const alt = atom.find((a) => /href=/.test(a) && (!/rel=/.test(a) || /rel=["']alternate["']/.test(a)));
  const href = alt?.match(/href=["']([^"']+)["']/)?.[1];
  return (href ?? plainText(pick(block, "link"))).trim();
}

/** Parse either format: RSS <item> or Atom <entry>. */
export function parseFeed(xml: string, feed: BlogFeed, limit = PER_FEED): Paper[] {
  const isAtom = !/<item[\s>]/.test(xml) && /<entry[\s>]/.test(xml);
  const blocks = xml.split(isAtom ? /<entry[\s>]/ : /<item[\s>]/).slice(1, limit + 1);
  return blocks.flatMap((block) => {
    const title = plainText(pick(block, "title"));
    const url = linkOf(block);
    if (!title || !/^https?:\/\//.test(url)) return [];
    const body = pick(block, "description") || pick(block, "summary") || pick(block, "content") || pick(block, "content:encoded");
    const date = pick(block, "pubDate") || pick(block, "published") || pick(block, "updated") || pick(block, "dc:date");
    const parsed = Date.parse(plainText(date));
    const author = plainText(pick(block, "dc:creator") || pick(pick(block, "author"), "name") || pick(block, "author"));
    const paper = sanitizePaper({
      id: `blog:${url.replace(/^https?:\/\/(www\.)?/, "")}`,
      title,
      abstract: plainText(body).slice(0, ABSTRACT_CHARS),
      authors: author ? [author] : [feed.name],
      publishedAt: Number.isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString(),
      tags: ["blog", feed.name.toLowerCase()],
      upvotes: 0,
      url,
      source: "blog",
      arxivId: arxivIdOf(url),
    }, `blog:${feed.name}`);
    return paper ? [paper] : [];
  });
}

/** Fetch every feed concurrently; one failing feed never sinks the rest. */
export async function fetchBlogs(signal?: AbortSignal, feeds = BLOG_FEEDS): Promise<{ papers: Paper[]; health: FeedHealth }> {
  const settled = await Promise.allSettled(feeds.map(async (f) => {
    const { body, cached } = await getCachedText(f.url, signal);
    return { papers: parseFeed(body, f), cached };
  }));
  const ok = settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const health: FeedHealth = ok.length === 0 ? "failed" : ok.every((r) => r.cached) ? "cached" : "live";
  return { papers: ok.flatMap((r) => r.papers), health };
}
