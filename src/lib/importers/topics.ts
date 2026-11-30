/** Shared shapes + topic extraction for history imports. Pure: no I/O, nothing stored. */
import { tokenize } from "../context/bm25";

export type ImportKind = "takeout" | "bibtex" | "ris" | "drive" | "notion";

/** One parsed record. `text` is only used in memory to count topics; it is never persisted or audited. */
export interface ImportItem { text: string; weight: number; id?: string }

export interface ImportTopic { topic: string; weight: number }

export interface ParsedImport {
  kind: ImportKind;
  /** Records found in the file (all videos, all bibliography entries). */
  total: number;
  /** Records kept after filtering (e.g. science/tech videos only). */
  kept: number;
  topics: ImportTopic[];
  /** arXiv / DOI ids found, normalised to KODA paper ids ("arxiv:2301.12345", "doi:10.1/x"). */
  ids: string[];
}

const NOISE = new Set(
  "watched video videos official full part episode live stream shorts short explained explain explaining tutorial lecture lectures course talk introduction intro beginners beginner guide how what why when best new vs review minutes hour hours day week ep vol paper papers proceedings conference journal arxiv preprint using based towards via approach study analysis method methods model models results learning data system systems fast large efficient novel improved simple".split(" "),
);

/** Weighted topic counts: each record contributes its weight once per distinct token; tokens need 2+ records. */
export function weightedTopics(items: ImportItem[], k = 12): ImportTopic[] {
  const score = new Map<string, number>();
  const seen = new Map<string, number>();
  for (const item of items) {
    for (const t of new Set(tokenize(item.text))) {
      if (t.length < 3 || /^\d/.test(t) || NOISE.has(t)) continue;
      score.set(t, (score.get(t) ?? 0) + item.weight);
      seen.set(t, (seen.get(t) ?? 0) + 1);
    }
  }
  const minRecords = items.length < 4 ? 1 : 2;
  const ranked = [...score.entries()].filter(([t]) => (seen.get(t) ?? 0) >= minRecords).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k);
  const top = ranked[0]?.[1] ?? 1;
  return ranked.map(([topic, w]) => ({ topic, weight: Number((w / top).toFixed(3)) }));
}

export const ARXIV_RE = /(?:arxiv(?:\.org)?[:./\s]*(?:abs\/|pdf\/)?|eprint\s*=\s*\{?)(\d{4}\.\d{4,5})/i;

export function paperIdOf(doi: string | undefined, arxiv: string | undefined): string | undefined {
  const a = arxiv?.match(/\d{4}\.\d{4,5}/)?.[0];
  if (a) return `arxiv:${a}`;
  const d = doi?.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").toLowerCase();
  return d && /^10\.\d{4,9}\//.test(d) ? `doi:${d}` : undefined;
}

export function summarise(kind: ImportKind, total: number, items: ImportItem[]): ParsedImport {
  const ids = [...new Set(items.flatMap((i) => (i.id ? [i.id] : [])))];
  return { kind, total, kept: items.length, topics: weightedTopics(items), ids };
}
