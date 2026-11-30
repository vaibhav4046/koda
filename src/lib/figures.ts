/**
 * Paper figures from arXiv's official HTML rendering (https://arxiv.org/html/<id>).
 * Fetched only when a reader opens a paper, cached in memory for a day; papers without an HTML version yield [].
 */
import { sanitizeUntrusted } from "@/lib/safety/sanitizer";
import { fetchWithRetry } from "@/lib/watch/http";

export interface PaperFigure {
  index: number;
  src: string;
  caption: string;
  width?: number;
  height?: number;
}

export const ARXIV_ID = /^\d{4}\.\d{4,5}$/;
const MAX_FIGURES = 8;
const MAX_CAPTION = 600;
const DAY_MS = 24 * 60 * 60 * 1000;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

function textOf(html: string): string {
  return html
    .replace(/<math[\s\S]*?<\/math>/g, (m) => m.match(/alttext="([^"]*)"/)?.[1] ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e] ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function attr(tag: string, name: string): string | undefined {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

/** Outermost <figure>...</figure> blocks (arXiv nests sub-figure panels inside a figure). */
function topLevelFigures(html: string): string[] {
  const out: string[] = [];
  const re = /<\/?figure\b[^>]*>/g;
  let depth = 0;
  let start = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m[0][1] !== "/") {
      if (depth === 0) start = m.index;
      depth++;
    } else if (depth > 0 && --depth === 0) {
      out.push(html.slice(start, m.index + m[0].length));
    }
  }
  return out;
}

function resolveSrc(src: string, baseUrl: string): string | null {
  try {
    const url = new URL(src, baseUrl);
    return url.protocol === "https:" && (url.hostname === "arxiv.org" || url.hostname.endsWith(".arxiv.org")) ? url.href : null;
  } catch {
    return null;
  }
}

/** Parses arXiv HTML into image figures (tables skipped), captions stripped of markup and sanitized. */
export function parseFigures(html: string, baseUrl: string): PaperFigure[] {
  const figures: PaperFigure[] = [];
  for (const block of topLevelFigures(html)) {
    if (figures.length >= MAX_FIGURES) break;
    const img = block.match(/<img\b[^>]*>/)?.[0];
    if (!img) continue;
    const rawSrc = attr(img, "src");
    const src = rawSrc ? resolveSrc(rawSrc, baseUrl) : null;
    if (!src) continue;
    const captions = block.match(/<figcaption\b[\s\S]*?<\/figcaption>/g) ?? [];
    const text = textOf(captions[captions.length - 1] ?? "");
    if (/^Table\s/i.test(text)) continue;
    const caption = sanitizeUntrusted(text, "arxiv-html").cleanText.slice(0, MAX_CAPTION) || `Figure ${figures.length + 1}`;
    const width = Number(attr(img, "width")) || undefined;
    const height = Number(attr(img, "height")) || undefined;
    figures.push({ index: figures.length, src, caption, width, height });
  }
  return figures;
}

const cache = new Map<string, { at: number; figures: PaperFigure[] }>();

/** Figures for an arXiv paper, [] when arXiv has no HTML version or the fetch fails. */
export async function getArxivFigures(arxivId: string): Promise<PaperFigure[]> {
  if (!ARXIV_ID.test(arxivId)) return [];
  const hit = cache.get(arxivId);
  if (hit && Date.now() - hit.at < DAY_MS) return hit.figures;
  let figures: PaperFigure[] = [];
  try {
    const res = await fetchWithRetry(`https://arxiv.org/html/${arxivId}`, { retries: 1, timeoutMs: 15_000 });
    if (res.headers.get("content-type")?.includes("html")) figures = parseFigures(await res.text(), res.url || `https://arxiv.org/html/${arxivId}`);
  } catch {
    figures = [];
  }
  cache.set(arxivId, { at: Date.now(), figures });
  return figures;
}
