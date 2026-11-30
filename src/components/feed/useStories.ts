import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { NoteCard } from "@/lib/types";
import type { Notebook } from "@/lib/notebooks";
import { localDate } from "@/lib/feed/dailyStack";
import { sinceLabel, unseen } from "@/lib/feed/loop";
import { getJson } from "../api";
import type { Shelf, ShelfPaperX, ShelfResponseX } from "../exploreTypes";
import { LOOP_EVENT, readLastVisit, readSeen, writeLastVisit } from "./loopStore";
import { fromNote, stackPaper } from "./useDailyStack";

const FETCHED: Shelf[] = ["new", "underrated", "blogs"];
const TOPICS = 3;

export interface StoryBubble {
  key: string;
  label: string;
  /** Unseen items first-class; when everything is seen, the bubble replays its items (muted ring). */
  items: ShelfPaperX[];
  unseenCount: number;
}

type Shelves = Partial<Record<Shelf, ShelfPaperX[]>>;

const ARXIV_CAT = /^[a-z-]+\.[a-z-]+$/i;
const CAT_NAME: Record<string, string> = { "cs.ai": "AI", "cs.lg": "ML", "cs.cl": "NLP", "cs.cv": "Vision", "cs.ir": "Search", "cs.ro": "Robotics", "stat.ml": "Stats ML" };
/** A paper's topic: its first plain tag ("agents"), else its arXiv category spelled out ("cs.CL" -> "NLP"). */
function topicOf(tags: string[]): string | undefined {
  const plain = tags.find((t) => t.trim() && !ARXIV_CAT.test(t.trim()));
  const cat = tags.find((t) => ARXIV_CAT.test(t.trim()));
  return plain?.trim() ?? (cat ? CAT_NAME[cat.trim().toLowerCase()] ?? cat.trim() : undefined);
}

/** Top topics among the newest papers: "agents · 4". */
function topicBubbles(papers: ShelfPaperX[]): Array<{ key: string; label: string; items: ShelfPaperX[] }> {
  const by = new Map<string, ShelfPaperX[]>();
  for (const p of papers) {
    const tag = topicOf(p.tags);
    if (tag) by.set(tag, [...(by.get(tag) ?? []), p]);
  }
  return [...by.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, TOPICS)
    .map(([tag, items]) => ({ key: `topic:${tag.toLowerCase()}`, label: tag, items }));
}

/** Papers the morning sweep filed into your notebooks today. */
function notebookItems(notebooks: Notebook[], notes: NoteCard[]): ShelfPaperX[] {
  const today = localDate();
  const bySlug = new Map(notes.map((n) => [n.slug, n]));
  const slugs = new Set(notebooks.flatMap((nb) => (nb.watchAdded ?? []).filter((w) => localDate(new Date(w.at)) === today).map((w) => w.slug)));
  return [...slugs].flatMap((s) => {
    const n = bySlug.get(s);
    return n ? [{ ...stackPaper(fromNote(n)), reason: "filed into your notebooks today" }] : [];
  });
}

/**
 * Stories row data: refetches the shelves on every open/focus (visibilitychange), counts what is new
 * since the last visit (never re-counting seen ids) and remembers this visit for the next "since" label.
 */
export function useStories(notebooks: Notebook[], notes: NoteCard[]) {
  const [shelves, setShelves] = useState<Shelves>({});
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [since, setSince] = useState("your last visit");
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasOpened = useRef(false);

  /** `isOpen`: a real app open/focus (moves the "since" mark); a plain refresh keeps it. */
  const refetch = useCallback(async (isOpen = true) => {
    if (isOpen || !hasOpened.current) {
      hasOpened.current = true;
      setSince(sinceLabel(readLastVisit()));
      writeLastVisit();
    }
    const results = await Promise.allSettled(FETCHED.map((s) => getJson<ShelfResponseX>(`/api/explore?shelf=${s}`)));
    const next: Shelves = {};
    results.forEach((r, i) => {
      if (r.status === "fulfilled") next[FETCHED[i]] = r.value.papers;
    });
    setError(results.every((r) => r.status === "rejected") ? "Could not load today's updates." : null);
    setShelves(next);
    setSeen(new Set(readSeen()));
    setLoading(false);
  }, []);

  useEffect(() => {
    // Dev StrictMode runs this twice: the second run must not overwrite the "since" mark it just read.
    void refetch(!hasOpened.current);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refetch();
    };
    const onLoop = () => setSeen(new Set(readSeen()));
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener(LOOP_EVENT, onLoop);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(LOOP_EVENT, onLoop);
    };
  }, [refetch]);

  const bubbles = useMemo<StoryBubble[]>(() => {
    const raw = [
      ...topicBubbles(shelves.new ?? []),
      { key: "underrated", label: "Underrated", items: shelves.underrated ?? [] },
      { key: "blogs", label: "Blogs", items: shelves.blogs ?? [] },
      { key: "notebooks", label: "Your notebooks", items: notebookItems(notebooks, notes) },
    ];
    return raw
      .filter((b) => b.items.length > 0)
      .map((b) => {
        const fresh = unseen(b.items, seen);
        return { key: b.key, label: b.label, items: fresh.length > 0 ? fresh : b.items, unseenCount: fresh.length };
      });
  }, [shelves, notebooks, notes, seen]);

  const newCount = useMemo(() => new Set(bubbles.flatMap((b) => (b.unseenCount > 0 ? b.items.map((i) => i.id) : []))).size, [bubbles]);
  return { bubbles, newCount, since, isLoading, error, refetch, gems: shelves.underrated ?? [], fresh: shelves.new ?? [] };
}
