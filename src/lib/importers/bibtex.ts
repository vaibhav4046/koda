/** BibTeX (Google Scholar "My library", Zotero, Mendeley) -> titles/keywords/venues -> topics + arXiv/DOI ids. */
import { ARXIV_RE, paperIdOf, summarise, type ImportItem, type ParsedImport } from "./topics";

const SKIP_TYPES = new Set(["comment", "preamble", "string"]);

/** Returns the index just past the brace that closes the one at `open`, or -1. */
function closeBrace(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}" && --depth === 0) return i + 1;
  }
  return -1;
}

/** field = {braced {nested}} | "quoted" | bare  ->  { field: value } (lower-case keys, braces stripped). */
export function parseFields(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([A-Za-z][\w-]*)\s*=\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    const start = re.lastIndex;
    let value = "";
    let end = start;
    if (body[start] === "{") {
      end = closeBrace(body, start);
      if (end < 0) break;
      value = body.slice(start + 1, end - 1);
    } else if (body[start] === '"') {
      end = body.indexOf('"', start + 1);
      if (end < 0) break;
      value = body.slice(start + 1, end);
      end += 1;
    } else {
      const bare = body.slice(start).match(/^[^,}\s]+/)?.[0] ?? "";
      value = bare;
      end = start + bare.length;
    }
    out[m[1].toLowerCase()] = value.replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
    re.lastIndex = end;
  }
  return out;
}

export function parseBibtexEntries(text: string): Record<string, string>[] {
  const entries: Record<string, string>[] = [];
  const re = /@(\w+)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const open = re.lastIndex - 1;
    const end = closeBrace(text, open);
    if (end < 0) break;
    re.lastIndex = end;
    if (SKIP_TYPES.has(m[1].toLowerCase())) continue;
    const body = text.slice(open + 1, end - 1);
    const comma = body.indexOf(",");
    entries.push(parseFields(comma < 0 ? "" : body.slice(comma + 1)));
  }
  return entries;
}

export function parseBibtex(text: string): ParsedImport {
  const entries = parseBibtexEntries(text);
  const items: ImportItem[] = entries.flatMap((f) => {
    if (!f.title) return [];
    const venue = f.journal ?? f.booktitle ?? "";
    const arxiv = f.eprint ?? [f.url, venue, f.note].join(" ").match(ARXIV_RE)?.[1];
    return [{ text: `${f.title} ${f.keywords ?? ""} ${venue}`, weight: 1, id: paperIdOf(f.doi, arxiv) }];
  });
  return summarise("bibtex", entries.length, items);
}
