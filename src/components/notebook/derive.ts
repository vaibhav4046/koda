/** Pure helpers for the notebook UI: compiled notebooks, starter questions and the mind-map graph. No LLM. */
import type { NoteCard } from "@/lib/types";

export interface WikiConcept {
  slug: string;
  title: string;
  sources: string[];
}

export interface CompiledNotebook {
  key: string;
  title: string;
  kicker: string;
  slugs: string[];
  /** Newest filing among the sources, for the "date · N sources" line. */
  updatedAt: string;
  /** First source with an arXiv id, for the paper thumbnail. */
  cover?: NoteCard;
}

const MIN_SOURCES = 2;
const MAX_FEATURED = 8;
const SWEEP_FALLBACK = 6;

/** "MemGPT: Towards LLMs as Operating Systems" reads as "MemGPT" in a question. */
const short = (title: string, max = 48): string => {
  const head = title.split(":")[0].trim();
  const t = head.length >= 3 ? head : title;
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
};
const titleCase = (s: string): string => (s.length <= 4 ? s.toUpperCase() : s[0].toUpperCase() + s.slice(1));

function compiled(key: string, title: string, kicker: string, slugs: string[], bySlug: Map<string, NoteCard>): CompiledNotebook | null {
  const notes = slugs.map((s) => bySlug.get(s)).filter((n): n is NoteCard => n !== undefined);
  if (!notes.length) return null;
  const updatedAt = notes.map((n) => n.filedAt).sort().at(-1) ?? "";
  return { key, title, kicker, slugs: notes.map((n) => n.slug), updatedAt, cover: notes.find((n) => n.arxivId) ?? notes[0] };
}

/**
 * "Compiled by KODA": today's sweep, then one notebook per wiki concept with 2+ sources
 * (or, before the wiki exists, per vault tag shared by 2+ notes).
 */
export function compileFeatured(notes: NoteCard[], lastFiled: string[], concepts: WikiConcept[] | null): CompiledNotebook[] {
  const bySlug = new Map(notes.map((n) => [n.slug, n]));
  const recent = [...notes].sort((a, b) => b.filedAt.localeCompare(a.filedAt)).slice(0, SWEEP_FALLBACK).map((n) => n.slug);
  const sweep = compiled("sweep", "This morning's sweep", "Today's sweep", lastFiled.length ? lastFiled : recent, bySlug);

  let groups: { key: string; title: string; slugs: string[] }[];
  if (concepts && concepts.length) {
    groups = concepts.map((c) => ({ key: `concept-${c.slug}`, title: titleCase(c.title), slugs: c.sources }));
  } else {
    const byTag = new Map<string, string[]>();
    for (const n of notes) for (const t of n.tags) byTag.set(t, [...(byTag.get(t) ?? []), n.slug]);
    groups = [...byTag.entries()].map(([tag, slugs]) => ({ key: `tag-${tag}`, title: titleCase(tag), slugs }));
  }
  const topical = groups
    .filter((g) => g.slugs.filter((s) => bySlug.has(s)).length >= MIN_SOURCES)
    .sort((a, b) => b.slugs.length - a.slugs.length || a.key.localeCompare(b.key))
    .map((g) => compiled(g.key, g.title, concepts?.length ? "Wiki concept" : "Shared tag", g.slugs, bySlug));
  return [sweep, ...topical].filter((c): c is CompiledNotebook => c !== null).slice(0, MAX_FEATURED);
}

/** Three first questions, built deterministically from the notebook's source titles and tags. */
export function starterQuestions(notes: Pick<NoteCard, "title" | "tags">[]): string[] {
  if (!notes.length) return [];
  const [a, b, c] = notes.map((n) => `"${short(n.title)}"`);
  if (!b) return [`What is the main contribution of ${a}?`, `How does ${a} evaluate its method?`, `What are the limitations of ${a}?`];
  const tagCounts = new Map<string, number>();
  for (const n of notes) for (const t of n.tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
  const topTag = [...tagCounts.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))[0]?.[0];
  return [
    `How do ${a} and ${b} differ in their approach?`,
    `What is the key finding of ${c ?? b}, and what evidence supports it?`,
    topTag ? `What open questions remain about ${topTag} across these sources?` : `What open questions remain across these sources?`,
  ];
}

export interface MapNode {
  id: string;
  label: string;
  kind: "root" | "source" | "tag";
  x: number;
  y: number;
}

export interface MapEdge {
  from: string;
  to: string;
  kind: "source" | "tag" | "link";
}

const SOURCE_RING = 0.36;
const TAG_RING = 0.8;

/** Radial map: notebook in the centre, sources on the inner ring, tags shared by 2+ sources on the outer ring, wikilinks between sources. */
export function mindMapGraph(title: string, notes: Pick<NoteCard, "slug" | "title" | "tags" | "links">[], radius: number): { nodes: MapNode[]; edges: MapEdge[] } {
  const nodes: MapNode[] = [{ id: "root", label: title, kind: "root", x: 0, y: 0 }];
  const edges: MapEdge[] = [];
  const angleOf = new Map<string, number>();
  notes.forEach((n, i) => {
    const angle = (i / notes.length) * Math.PI * 2 - Math.PI / 2;
    angleOf.set(n.slug, angle);
    nodes.push({ id: n.slug, label: n.title, kind: "source", x: Math.cos(angle) * radius * SOURCE_RING, y: Math.sin(angle) * radius * SOURCE_RING });
    edges.push({ from: "root", to: n.slug, kind: "source" });
  });
  const inSet = new Set(notes.map((n) => n.slug));
  for (const n of notes) for (const l of n.links) if (inSet.has(l) && n.slug < l) edges.push({ from: n.slug, to: l, kind: "link" });

  const tagSources = new Map<string, string[]>();
  for (const n of notes) for (const t of n.tags) tagSources.set(t, [...(tagSources.get(t) ?? []), n.slug]);
  for (const [tag, slugs] of tagSources) {
    if (slugs.length < 2) continue;
    // Place the tag at the mean direction of its sources so its edges stay short.
    const sx = slugs.reduce((s, x) => s + Math.cos(angleOf.get(x) ?? 0), 0);
    const sy = slugs.reduce((s, x) => s + Math.sin(angleOf.get(x) ?? 0), 0);
    const angle = sx === 0 && sy === 0 ? (angleOf.get(slugs[0]) ?? 0) + 0.3 : Math.atan2(sy, sx);
    nodes.push({ id: `tag:${tag}`, label: tag, kind: "tag", x: Math.cos(angle) * radius * TAG_RING, y: Math.sin(angle) * radius * TAG_RING });
    for (const s of slugs) edges.push({ from: s, to: `tag:${tag}`, kind: "tag" });
  }
  return { nodes, edges };
}
