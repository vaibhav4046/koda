/** RIS exports (Zotero, Mendeley, Google Scholar) -> titles/keywords/venues -> topics + arXiv/DOI ids. */
import { ARXIV_RE, paperIdOf, summarise, type ImportItem, type ParsedImport } from "./topics";

export interface RisRecord { title: string; keywords: string[]; venue: string; doi?: string; urls: string[] }

const TITLE = new Set(["TI", "T1"]);
const VENUE = new Set(["JO", "JF", "T2", "BT", "JA"]);

export function parseRisRecords(text: string): RisRecord[] {
  const records: RisRecord[] = [];
  let cur: RisRecord | null = null;
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^([A-Z][A-Z0-9])  -\s?(.*)$/);
    if (!m) continue;
    const [, tag, value] = m;
    const v = value.trim();
    if (tag === "TY") {
      cur = { title: "", keywords: [], venue: "", urls: [] };
      continue;
    }
    if (!cur) continue;
    // The record under construction is local to this loop; it is only shared once ER closes it.
    if (tag === "ER") {
      records.push(cur);
      cur = null;
    } else if (TITLE.has(tag) && !cur.title) cur.title = v;
    else if (tag === "KW") cur.keywords.push(v);
    else if (VENUE.has(tag) && !cur.venue) cur.venue = v;
    else if (tag === "DO") cur.doi = v;
    else if (tag === "UR" || tag === "L1") cur.urls.push(v);
  }
  return records;
}

export function parseRis(text: string): ParsedImport {
  const records = parseRisRecords(text);
  const items: ImportItem[] = records.flatMap((r) => {
    if (!r.title) return [];
    const arxiv = [...r.urls, r.venue].join(" ").match(ARXIV_RE)?.[1];
    return [{ text: `${r.title} ${r.keywords.join(" ")} ${r.venue}`, weight: 1, id: paperIdOf(r.doi, arxiv) }];
  });
  return summarise("ris", records.length, items);
}
