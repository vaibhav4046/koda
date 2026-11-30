/** Notebooks: named scopes over vault notes, stored in .koda/notebooks.json. Deleting a notebook never deletes notes. */
import crypto from "node:crypto";
import { p, readJson, writeJson } from "./fsio";
import { listNotes } from "./vault/obsidian";

export interface WatchAdd {
  slug: string;
  at: string;
}

export interface Notebook {
  id: string;
  title: string;
  emoji: string;
  slugs: string[];
  watchTopic?: string;
  /** Papers the morning sweep filed in here; drives the "+N new today" badge. */
  watchAdded?: WatchAdd[];
  /** Built-in notebooks (Daily Curiosity) are pinned first and cannot be deleted. */
  builtIn?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotebookInput {
  title: string;
  emoji?: string;
  slugs?: string[];
  watchTopic?: string;
}

export interface NotebookPatch {
  title?: string;
  emoji?: string;
  watchTopic?: string | null;
  addSlugs?: string[];
  removeSlugs?: string[];
}

interface NoteLike {
  slug: string;
  title: string;
  tags: string[];
}

export const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;

const file = (): string => p(".koda", "notebooks.json");
const EMOJIS = ["📓", "🧠", "🔭", "🧪", "📚", "🛰️", "🌿", "🧩"];
const SEED_COUNT = 2;
export const DAILY_ID = "nb_daily";
/** How many of a sweep's filed papers go into Daily Curiosity. */
const DAILY_MAX = 5;

function dailyNotebook(): Notebook {
  const ts = now();
  return { id: DAILY_ID, title: "Daily Curiosity", emoji: "☀️", slugs: [], builtIn: true, createdAt: ts, updatedAt: ts };
}

/** Daily Curiosity always exists and always comes first. */
const withDaily = (list: Notebook[]): Notebook[] => {
  const daily = list.find((n) => n.id === DAILY_ID) ?? dailyNotebook();
  return [daily, ...list.filter((n) => n.id !== DAILY_ID)];
};

const pickEmoji = (title: string): string => EMOJIS[[...title].reduce((h, c) => h + c.charCodeAt(0), 0) % EMOJIS.length];
const unique = (xs: string[]): string[] => [...new Set(xs)];
const now = (): string => new Date().toISOString();
const titleCase = (tag: string): string => (tag.length <= 4 ? tag.toUpperCase() : tag[0].toUpperCase() + tag.slice(1));

function save(list: Notebook[]): void {
  writeJson(file(), list);
}

/** First boot: two notebooks from the most common vault tags, each watching its tag. */
function seedFromTags(notes: NoteLike[]): Notebook[] {
  const counts = new Map<string, string[]>();
  for (const n of notes) for (const t of n.tags) counts.set(t, [...(counts.get(t) ?? []), n.slug]);
  // A tag on most of the vault (e.g. "preloaded") says nothing about a topic; skip it.
  const isTopical = (s: string[]) => s.length >= 2 && s.length <= notes.length / 2;
  const top = [...counts.entries()].filter(([, s]) => isTopical(s)).sort((a, b) => b[1].length - a[1].length).slice(0, SEED_COUNT);
  return top.map(([tag, slugs]) => buildNotebook({ title: titleCase(tag), slugs, watchTopic: tag }));
}

function buildNotebook(input: NotebookInput): Notebook {
  const ts = now();
  return {
    id: `nb_${crypto.randomBytes(4).toString("hex")}`,
    title: input.title.trim(),
    emoji: input.emoji ?? pickEmoji(input.title),
    slugs: unique(input.slugs ?? []),
    watchTopic: input.watchTopic?.trim() || undefined,
    createdAt: ts,
    updatedAt: ts,
  };
}

export function listNotebooks(): Notebook[] {
  const stored = readJson<Notebook[] | null>(file(), null);
  if (stored?.some((n) => n.id === DAILY_ID)) return withDaily(stored);
  const list = withDaily(stored ?? seedFromTags(listNotes()));
  save(list);
  return list;
}

export const getNotebook = (id: string): Notebook | null => listNotebooks().find((n) => n.id === id) ?? null;

export function createNotebook(input: NotebookInput): Notebook {
  const nb = buildNotebook(input);
  save(withDaily([nb, ...listNotebooks()]));
  return nb;
}

export function updateNotebook(id: string, patch: NotebookPatch): Notebook | null {
  const list = listNotebooks();
  const current = list.find((n) => n.id === id);
  if (!current) return null;
  const removed = new Set(patch.removeSlugs ?? []);
  const next: Notebook = {
    ...current,
    title: patch.title?.trim() || current.title,
    emoji: patch.emoji ?? current.emoji,
    watchTopic: patch.watchTopic === null ? undefined : patch.watchTopic?.trim() || current.watchTopic,
    slugs: unique([...current.slugs, ...(patch.addSlugs ?? [])]).filter((s) => !removed.has(s)),
    updatedAt: now(),
  };
  save(list.map((n) => (n.id === id ? next : n)));
  return next;
}

/** Only called by the approval executor once a human approved the delete. */
export function deleteNotebook(id: string): boolean {
  const list = listNotebooks();
  if (!list.some((n) => n.id === id && !n.builtIn)) return false;
  save(list.filter((n) => n.id !== id));
  return true;
}

const words = (s: string): string[] => s.toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean);

/** A note matches a watch topic when a tag equals it, or every topic word appears in its title or tags. */
export function matchesWatch(topic: string, note: NoteLike): boolean {
  const t = topic.trim().toLowerCase();
  if (!t) return false;
  if (note.tags.some((tag) => tag.toLowerCase() === t)) return true;
  const haystack = new Set(words(`${note.title} ${note.tags.join(" ")}`));
  const wanted = words(t);
  return wanted.length > 0 && wanted.every((w) => haystack.has(w));
}

/** After a sweep files notes: add each to every notebook whose watch topic matches. Returns what changed. */
export function fileIntoNotebooks(filed: NoteLike[]): { title: string; slugs: string[] }[] {
  if (!filed.length) return [];
  const ts = now();
  const changes: { title: string; slugs: string[] }[] = [];
  const next = listNotebooks().map((nb) => {
    const wanted = nb.id === DAILY_ID ? filed.slice(0, DAILY_MAX) : nb.watchTopic ? filed.filter((n) => matchesWatch(nb.watchTopic as string, n)) : [];
    const slugs = wanted.map((n) => n.slug).filter((s) => !nb.slugs.includes(s));
    if (!slugs.length) return nb;
    changes.push({ title: nb.title, slugs });
    return withAdded(nb, slugs, ts);
  });
  if (changes.length) save(next);
  return changes;
}

/** Newest first for Daily Curiosity (a rolling feed); appended for topic notebooks. */
function withAdded(nb: Notebook, slugs: string[], ts: string): Notebook {
  const ordered = nb.id === DAILY_ID ? [...slugs, ...nb.slugs] : [...nb.slugs, ...slugs];
  return { ...nb, slugs: ordered, watchAdded: [...(nb.watchAdded ?? []), ...slugs.map((slug) => ({ slug, at: ts }))], updatedAt: ts };
}

/** A paper the user liked or saved also lands in Daily Curiosity. */
export function addToDaily(slugs: string[]): Notebook {
  const list = listNotebooks();
  const daily = list.find((n) => n.id === DAILY_ID) as Notebook;
  const fresh = slugs.filter((s) => !daily.slugs.includes(s));
  if (!fresh.length) return daily;
  const next = withAdded(daily, fresh, now());
  save(list.map((n) => (n.id === DAILY_ID ? next : n)));
  return next;
}
