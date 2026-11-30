/**
 * Sequential, polite fetchers for the operator library preload: HF Daily Papers by date, arXiv by topic
 * (3s apart, per arXiv's API terms) and OpenAlex classics (most-cited). The watch fetchers in
 * src/lib/watch/sources.ts don't expose date/sort parameters, so these are small dedicated parsers.
 */
import type { Paper } from "../src/lib/types";
import { fetchWithRetry } from "../src/lib/watch/http";

const HF_GAP_MS = 400;
const ARXIV_GAP_MS = 3_000;
const OPENALEX_GAP_MS = 300;

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const decode = (s: string): string =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

interface HfItem { paper?: { id?: string; title?: string; summary?: string; publishedAt?: string; upvotes?: number; ai_keywords?: string[]; authors?: { name?: string }[] } }

export async function fetchHfDays(days: number, log: (s: string) => void): Promise<Paper[]> {
  const out: Paper[] = [];
  for (let d = 0; d < days; d++) {
    const date = new Date(Date.now() - d * 86_400_000).toISOString().slice(0, 10);
    try {
      const res = await fetchWithRetry(`https://huggingface.co/api/daily_papers?date=${date}`, { retries: 1 });
      const items = (await res.json()) as HfItem[];
      for (const { paper: p } of items) {
        if (!p?.id || !p.title) continue;
        out.push({
          id: `arxiv:${p.id}`, title: decode(p.title), abstract: decode(p.summary ?? ""),
          authors: (p.authors ?? []).flatMap((a) => (a.name ? [a.name] : [])),
          publishedAt: p.publishedAt ?? `${date}T00:00:00.000Z`,
          tags: (p.ai_keywords ?? []).slice(0, 4).map((k) => k.toLowerCase()),
          upvotes: p.upvotes ?? 0, url: `https://huggingface.co/papers/${p.id}`, source: "huggingface", arxivId: p.id,
        });
      }
      log(`hf ${date}: ${items.length}`);
    } catch (err) {
      log(`hf ${date}: failed (${err instanceof Error ? err.message : String(err)})`);
    }
    await sleep(HF_GAP_MS);
  }
  return out;
}

function parseArxiv(xml: string): Paper[] {
  return xml.split("<entry>").slice(1).flatMap((entry) => {
    const pick = (tag: string) => entry.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
    const arxivId = pick("id").match(/abs\/([^v\s<]+)/)?.[1];
    const title = decode(pick("title"));
    if (!arxivId || !title) return [];
    return [{
      id: `arxiv:${arxivId}`, title, abstract: decode(pick("summary")),
      authors: [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)].map((m) => decode(m[1])),
      publishedAt: pick("published") || new Date().toISOString(),
      tags: [...entry.matchAll(/<category term="([^"]+)"/g)].slice(0, 3).map((m) => m[1].toLowerCase()),
      upvotes: 0, url: `https://arxiv.org/abs/${arxivId}`, source: "arxiv" as const, arxivId,
    }];
  });
}

export async function fetchArxivTopics(topics: string[], perTopic: number, log: (s: string) => void): Promise<Paper[]> {
  const out: Paper[] = [];
  for (const [i, topic] of topics.entries()) {
    if (i > 0) await sleep(ARXIV_GAP_MS);
    const q = encodeURIComponent(`all:"${topic}" AND (cat:cs.CL OR cat:cs.AI OR cat:cs.LG OR cat:cs.IR)`);
    try {
      const res = await fetchWithRetry(`https://export.arxiv.org/api/query?search_query=${q}&sortBy=submittedDate&sortOrder=descending&max_results=${perTopic}`, { retries: 1, timeoutMs: 20_000 });
      const papers = parseArxiv(await res.text());
      out.push(...papers);
      log(`arxiv "${topic}": ${papers.length}`);
    } catch (err) {
      log(`arxiv "${topic}": failed (${err instanceof Error ? err.message : String(err)})`);
    }
  }
  return out;
}

interface OaWork {
  id: string; doi?: string | null; title?: string | null; publication_date?: string; ids?: { arxiv?: string };
  authorships?: { author?: { display_name?: string } }[]; topics?: { display_name: string }[];
  abstract_inverted_index?: Record<string, number[]> | null; cited_by_count?: number;
}

function abstractOf(index: OaWork["abstract_inverted_index"]): string {
  if (!index) return "";
  const words: string[] = [];
  for (const [word, positions] of Object.entries(index)) for (const p of positions) words[p] = word;
  return words.filter(Boolean).join(" ");
}

export async function fetchOpenAlexClassics(topics: string[], perTopic: number, log: (s: string) => void): Promise<Paper[]> {
  const out: Paper[] = [];
  for (const topic of topics) {
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(topic)}&filter=type:article,has_abstract:true&sort=cited_by_count:desc&per_page=${perTopic}`;
    try {
      const { results } = (await (await fetchWithRetry(url, { retries: 1 })).json()) as { results?: OaWork[] };
      for (const w of results ?? []) {
        if (!w.title) continue;
        const doi = w.doi?.replace("https://doi.org/", "") || undefined;
        out.push({
          id: `openalex:${w.id.split("/").pop()}`, title: decode(w.title), abstract: abstractOf(w.abstract_inverted_index),
          authors: (w.authorships ?? []).flatMap((a) => (a.author?.display_name ? [a.author.display_name] : [])),
          publishedAt: w.publication_date ?? "", tags: (w.topics ?? []).slice(0, 3).map((t) => t.display_name.toLowerCase()),
          upvotes: 0, url: doi ? `https://doi.org/${doi}` : w.id, source: "openalex", doi,
        });
      }
      log(`openalex "${topic}": ${results?.length ?? 0}`);
    } catch (err) {
      log(`openalex "${topic}": failed (${err instanceof Error ? err.message : String(err)})`);
    }
    await sleep(OPENALEX_GAP_MS);
  }
  return out;
}
