/** Obsidian vault access: notes in vault/papers/*.md with frontmatter and [[wikilinks]]. */
import fs from "node:fs";
import path from "node:path";
import type { NoteStatus, PaperSource, VaultNote } from "../types";
import { ensureDir, paths, writeText } from "../fsio";
import { parseFrontmatter, serializeFrontmatter, type Frontmatter } from "./frontmatter";

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64)
    .replace(/-$/, "");
}

export function parseWikilinks(body: string): string[] {
  const out = new Set<string>();
  for (const m of body.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)) out.add(slugify(m[1]));
  return [...out];
}

const str = (v: unknown, d = ""): string => (typeof v === "string" ? v : v == null ? d : String(v));
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : typeof v === "string" && v ? [v] : []);

function fromFile(slug: string, text: string): VaultNote {
  const { data, body } = parseFrontmatter(text);
  return {
    slug,
    title: str(data.title, slug),
    authors: list(data.authors),
    publishedAt: str(data.publishedAt),
    source: str(data.source, "upload") as PaperSource,
    tags: list(data.tags),
    status: str(data.status, "unread") as NoteStatus,
    url: str(data.url) || undefined,
    doi: str(data.doi) || undefined,
    arxivId: str(data.arxivId) || undefined,
    validFrom: str(data.validFrom),
    validUntil: data.validUntil == null ? null : str(data.validUntil),
    supersedes: str(data.supersedes) || undefined,
    noveltyDelta: typeof data.noveltyDelta === "number" ? data.noveltyDelta : 1,
    filedAt: str(data.filedAt),
    summary: str(data.summary),
    body,
    links: parseWikilinks(body),
    backlinks: [],
  };
}

const noteFile = (slug: string) => path.join(paths.papers(), `${slug}.md`);

/** All notes with backlinks resolved. */
export function listNotes(): VaultNote[] {
  ensureDir(paths.papers());
  const notes = fs
    .readdirSync(paths.papers())
    .filter((f) => f.endsWith(".md"))
    .map((f) => fromFile(f.slice(0, -3), fs.readFileSync(path.join(paths.papers(), f), "utf8")));
  const bySlug = new Map(notes.map((n) => [n.slug, n]));
  for (const n of notes) for (const l of n.links) bySlug.get(l)?.backlinks.push(n.slug);
  return notes;
}

export function getNote(slug: string): VaultNote | null {
  return listNotes().find((n) => n.slug === slug) ?? null;
}

export const noteExists = (slug: string): boolean => fs.existsSync(noteFile(slug));

export function graphEdges(notes = listNotes()): { source: string; target: string }[] {
  const known = new Set(notes.map((n) => n.slug));
  return notes.flatMap((n) => n.links.filter((l) => known.has(l)).map((target) => ({ source: n.slug, target })));
}

export type NewNote = Omit<VaultNote, "links" | "backlinks">;

export class NoteExistsError extends Error {
  constructor(slug: string) {
    super(`note "${slug}" exists; overwrite requires approval`);
  }
}

/** Refuses to replace an existing note unless the caller passed the approval gate. */
export function writeNote(note: NewNote, opts: { approvedOverwrite?: boolean } = {}): string {
  if (noteExists(note.slug) && !opts.approvedOverwrite) throw new NoteExistsError(note.slug);
  const fm: Frontmatter = {
    title: note.title,
    authors: note.authors,
    publishedAt: note.publishedAt,
    source: note.source,
    tags: note.tags,
    status: note.status,
    url: note.url ?? null,
    doi: note.doi ?? null,
    arxivId: note.arxivId ?? null,
    validFrom: note.validFrom,
    validUntil: note.validUntil,
    supersedes: note.supersedes ?? null,
    noveltyDelta: Number(note.noveltyDelta.toFixed(3)),
    filedAt: note.filedAt,
    summary: note.summary,
  };
  writeText(noteFile(note.slug), serializeFrontmatter(fm) + note.body.trimStart());
  return note.slug;
}

/** Only called by the approvals executor after a human approved the delete. */
export function deleteNoteApproved(slug: string): boolean {
  if (!noteExists(slug)) return false;
  fs.rmSync(noteFile(slug));
  return true;
}
