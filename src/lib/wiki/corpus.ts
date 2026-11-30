/** Retrieval over the compiled wiki: index.md routes the query to candidate concepts, whose pages join the funnel corpus first. */
import type { VaultNote } from "../types";
import { readText } from "../fsio";
import { tokenize } from "../context/bm25";
import { noteToDoc, type FunnelDoc } from "../context/funnel";
import { CONCEPT_PREFIX, pageSlugOf } from "./answers";
import { parseConcept, type ConceptPage } from "./compile";
import { bulletLines, readPage, sectionsOf, wikiPaths } from "./store";

/** Compiled synthesis outranks raw paper chunks on equal BM25 evidence. */
export const CONCEPT_BOOST = 1.5;

/** Stage 0: read index.md's Concepts catalog and keep the concepts whose line shares a term with the query. */
export function routeConcepts(query: string): string[] {
  const q = new Set(tokenize(query));
  const lines = bulletLines(sectionsOf(readText(wikiPaths.index()) ?? "").get("Concepts"));
  return lines
    .map((l) => /^\[\[([^\]]+)\]\]\s*[—-]\s*(.*)$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null && tokenize(`${m[1].replace(/-/g, " ")} ${m[2]}`).some((t) => q.has(t)))
    .map((m) => m[1]);
}

const conceptText = (c: ConceptPage): string =>
  [`${c.title}. ${c.synthesis}`, ...c.sources.map((s) => `${s.slug}: ${s.adds}`), ...c.tensions.map((t) => `Tension: ${t}`)].join("\n");

export function conceptDoc(c: ConceptPage): FunnelDoc {
  return {
    slug: `${CONCEPT_PREFIX}${c.slug}`, title: `Concept: ${c.title}`, tags: ["concept", ...c.slug.split("-")], text: conceptText(c),
    validUntil: null, links: c.sources.map((s) => s.slug), boost: CONCEPT_BOOST,
  };
}

/** Funnel corpus: routed concept pages (compiled knowledge) first, then every paper note. */
export function wikiCorpus(query: string, notes: VaultNote[]): FunnelDoc[] {
  const concepts = routeConcepts(query)
    .map((slug) => readPage(wikiPaths.concepts(), slug))
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .map((p) => conceptDoc(parseConcept(p)));
  return [...concepts, ...notes.map(noteToDoc)];
}

/** Concept pages as pseudo-notes, so `/api/vault/concept-<slug>` (citation chips) can open them. */
export function conceptAsNote(citeSlug: string): VaultNote | null {
  const page = readPage(wikiPaths.concepts(), pageSlugOf(citeSlug));
  if (!page) return null;
  const c = parseConcept(page);
  const firstSentence = /^[^.!?]+[.!?]?/.exec(c.synthesis.replace(/\[\[([^\]|]+)\]\]/g, "$1"))?.[0] ?? c.title;
  return {
    slug: citeSlug, title: `Concept: ${c.title}`, authors: [], publishedAt: c.updated, source: "upload", tags: ["concept"], status: "unread",
    validFrom: c.updated, validUntil: null, noveltyDelta: 0, filedAt: c.updated, summary: firstSentence,
    body: page.body.replace(/^# .*\n/, ""), links: c.sources.map((s) => s.slug), backlinks: [],
  };
}
