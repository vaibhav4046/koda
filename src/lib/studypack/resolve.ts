/** Resolve a classified link into title/description/text via official, single user-initiated fetches. */
import { sanitizeUntrusted } from "../safety/sanitizer";
import { fetchWithRetry } from "../watch/http";
import { fetchKeenableMarkdown } from "../watch/keenable";
import { feedUrl, parseYouTubeFeed, YOUTUBE_CHANNELS } from "../watch/feeds/youtube";
import type { ClassifiedLink } from "./classify";

export interface ResolvedSource {
  title: string;
  author: string;
  description: string;
  /** Where each piece of context came from, shown as the step detail. */
  via: string[];
}

const PAGE_CAP = 200_000;
const TEXT_CAP = 6_000;

const json = async <T>(url: string, signal: AbortSignal): Promise<T> => (await (await fetchWithRetry(url, { signal, retries: 0, timeoutMs: 8_000 })).json()) as T;

interface OEmbed { title?: string; author_name?: string }

async function resolveYouTube(link: ClassifiedLink, signal: AbortSignal): Promise<ResolvedSource> {
  const o = await json<OEmbed>(`https://www.youtube.com/oembed?url=${encodeURIComponent(link.url)}&format=json`, signal);
  const out: ResolvedSource = { title: o.title ?? "YouTube video", author: o.author_name ?? "YouTube", description: "", via: ["YouTube oEmbed"] };
  const channel = YOUTUBE_CHANNELS.find((c) => c.name.toLowerCase() === out.author.toLowerCase());
  if (!channel) return out;
  try {
    const xml = await (await fetchWithRetry(feedUrl(channel.id), { signal, retries: 0, timeoutMs: 6_000 })).text();
    const hit = parseYouTubeFeed(xml, channel.name, 50).find((p) => p.url.includes(link.id));
    if (hit) return { ...out, description: hit.abstract, via: [...out.via, "followed-channel feed"] };
  } catch { /* the feed is a bonus; oEmbed alone still yields a title */ }
  return out;
}

interface OpenAlexWork { title?: string; display_name?: string; authorships?: { author: { display_name: string } }[]; abstract_inverted_index?: Record<string, number[]> | null }

const invert = (idx: Record<string, number[]> | null | undefined): string => {
  if (!idx) return "";
  const words: string[] = [];
  for (const [w, at] of Object.entries(idx)) for (const i of at) words[i] = w;
  return words.filter(Boolean).join(" ");
};

async function resolveWork(doi: string, signal: AbortSignal, label: string): Promise<ResolvedSource> {
  const w = await json<OpenAlexWork>(`https://api.openalex.org/works/doi:${encodeURIComponent(doi)}`, signal);
  return {
    title: w.title ?? w.display_name ?? doi,
    author: (w.authorships ?? []).slice(0, 3).map((a) => a.author.display_name).join(", ") || "unknown",
    description: invert(w.abstract_inverted_index),
    via: [`OpenAlex (${label})`],
  };
}

const stripHtml = (html: string): string =>
  html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

async function resolveBlog(link: ClassifiedLink, signal: AbortSignal): Promise<ResolvedSource> {
  const md = process.env.KEENABLE_API_KEY ? await fetchKeenableMarkdown(link.url, signal) : null;
  if (md) return { title: md.match(/^#\s+(.+)$/m)?.[1] ?? new URL(link.url).hostname, author: new URL(link.url).hostname, description: md.slice(0, TEXT_CAP), via: ["Keenable fetch"] };
  // One user-initiated GET, size-capped; never crawls further.
  const res = await fetchWithRetry(link.url, { signal, retries: 0, timeoutMs: 8_000 });
  const html = (await res.text()).slice(0, PAGE_CAP);
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? new URL(link.url).hostname;
  return { title: stripHtml(title), author: new URL(link.url).hostname, description: stripHtml(html).slice(0, TEXT_CAP), via: ["single page fetch"] };
}

/** Everything returned is sanitized; the transcript the user pasted is appended to the description. */
export async function resolveSource(link: ClassifiedLink, transcript: string, signal: AbortSignal): Promise<ResolvedSource> {
  const raw =
    link.kind === "youtube" ? await resolveYouTube(link, signal)
    : link.kind === "arxiv" ? await resolveWork(`10.48550/arXiv.${link.id}`, signal, "arXiv")
    : link.kind === "doi" ? await resolveWork(link.id, signal, "DOI")
    : await resolveBlog(link, signal);
  const text = transcript.trim() ? `${raw.description}\n\nTranscript:\n${transcript.slice(0, 20_000)}` : raw.description;
  const clean = sanitizeUntrusted(`${raw.title}\n${text}`, link.kind);
  const [title, ...rest] = clean.cleanText.split("\n");
  return { ...raw, title: title.trim() || raw.title, description: rest.join("\n").trim(), via: transcript.trim() ? [...raw.via, "pasted transcript"] : raw.via };
}
