/** Citation export: verified via doi.org content negotiation, or built from the note's own arXiv metadata. */
import type { VaultNote } from "./types";

export type CitationSource = "doi.org" | "arxiv-metadata";

export interface CitationExport {
  bibtex: string;
  apa: string;
  source: CitationSource;
}

export type CitableNote = Pick<VaultNote, "slug" | "title" | "authors" | "publishedAt" | "url" | "doi" | "arxivId">;

export class NotCitableError extends Error {
  constructor(slug: string) {
    super(`note ${slug} has no DOI or arXiv id`);
    this.name = "NotCitableError";
  }
}

const DOI_TIMEOUT_MS = 8000;
const DOI_PATTERN = /^10\.\d{4,9}\/\S+$/;
// ponytail: process-lifetime cache, unbounded; fine for a vault of hundreds of notes.
const cache = new Map<string, CitationExport>();

async function fetchDoiFormat(doi: string, accept: string): Promise<string> {
  const res = await fetch(`https://doi.org/${encodeURI(doi)}`, {
    headers: { Accept: accept },
    redirect: "follow",
    signal: AbortSignal.timeout(DOI_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`doi.org ${res.status} for ${doi}`);
  const text = (await res.text()).trim();
  if (!text) throw new Error(`doi.org returned an empty body for ${doi}`);
  return text;
}

async function fromDoi(doi: string): Promise<CitationExport> {
  const [bibtex, apa] = await Promise.all([
    fetchDoiFormat(doi, "application/x-bibtex"),
    fetchDoiFormat(doi, "text/x-bibliography; style=apa"),
  ]);
  // doi.org wraps titles in <i>…</i>; drop the markup so the copied text is plain.
  return { bibtex, apa: apa.replace(/<[^>]+>/g, ""), source: "doi.org" };
}

const yearOf = (date: string): string | null => /^\d{4}/.exec(date)?.[0] ?? null;

function bibKey(note: CitableNote, year: string | null): string {
  const surname = note.authors[0]?.trim().split(/\s+/).pop() ?? "";
  const word = note.title.split(/\s+/).find((w) => /[a-z]{3,}/i.test(w)) ?? "";
  const key = `${surname}${year ?? ""}${word}`.toLowerCase().replace(/[^a-z0-9]/g, "");
  return key || note.slug.replace(/[^a-z0-9]/g, "");
}

/** "Aidan N. Gomez" -> "Gomez, A. N." */
function apaName(full: string): string {
  const parts = full.trim().split(/\s+/);
  const last = parts.pop() ?? "";
  const initials = parts.map((p) => `${p[0]?.toUpperCase() ?? ""}.`).join(" ");
  return initials ? `${last}, ${initials}` : last;
}

function apaAuthors(authors: string[]): string {
  const names = authors.map(apaName);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
}

/** Deterministic @misc entry + APA string from the note's own fields. Never adds fields it does not have. */
export function buildArxivCitation(note: CitableNote & { arxivId: string }): CitationExport {
  const year = yearOf(note.publishedAt);
  const url = note.url ?? `https://arxiv.org/abs/${note.arxivId}`;
  const fields: [string, string | null][] = [
    ["title", `{${note.title}}`],
    ["author", note.authors.length ? note.authors.join(" and ") : null],
    ["year", year],
    ["eprint", note.arxivId],
    ["archivePrefix", "arXiv"],
    ["url", url],
  ];
  const body = fields
    .filter((f): f is [string, string] => f[1] !== null)
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(",\n");
  const bibtex = `@misc{${bibKey(note, year)},\n${body}\n}`;

  const who = apaAuthors(note.authors);
  const apa = [who, `(${year ?? "n.d."}).`, `${note.title}.`, `arXiv:${note.arxivId}.`, url]
    .filter(Boolean)
    .join(" ");
  return { bibtex, apa, source: "arxiv-metadata" };
}

export async function fetchCitation(note: CitableNote): Promise<CitationExport> {
  const cached = cache.get(note.slug);
  if (cached) return cached;
  const doi = note.doi?.trim();
  let result: CitationExport;
  if (doi && DOI_PATTERN.test(doi)) {
    result = await fromDoi(doi);
  } else if (note.arxivId) {
    result = buildArxivCitation({ ...note, arxivId: note.arxivId });
  } else {
    throw new NotCitableError(note.slug);
  }
  cache.set(note.slug, result);
  return result;
}
