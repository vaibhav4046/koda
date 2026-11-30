import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { NoteCard, Paper } from "@/lib/types";
import { spark } from "@/lib/feed/spark";
import { freshState, localDate, pickStack, progress, restore, review, type Review, type StackItem, type StackState } from "@/lib/feed/dailyStack";
import { useResource, type VaultIndex } from "../api";
import type { RankedPaperX, ShelfPaperX } from "../exploreTypes";
import { useKoda } from "../KodaContext";
import { markSeen, recordActivity } from "./loopStore";

const KEY = "koda.dailyStack";

function load(): StackState {
  try {
    return restore(JSON.parse(window.localStorage.getItem(KEY) ?? "null"), localDate());
  } catch {
    return freshState(localDate());
  }
}

function save(st: StackState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* storage blocked: the stack still works for this visit */
  }
}

export const fromNote = (n: NoteCard): StackItem => ({
  id: n.arxivId ? `arxiv:${n.arxivId}` : `vault:${n.slug}`, title: n.title, abstract: n.summary, tags: n.tags, url: n.url ?? "",
  slug: n.slug, origin: "sweep", publishedAt: n.publishedAt, arxivId: n.arxivId,
});
const fromPaper = (p: RankedPaperX): StackItem => ({
  id: p.id, title: p.title, abstract: p.abstract, tags: p.tags, url: p.url, origin: "ranked",
  publishedAt: p.publishedAt, thumbnailUrl: p.thumbnailUrl, arxivId: p.arxivId, matchScore: p.matchScore, breakdown: p.breakdown,
});

/** Renders a stored stack item with the same cards as the feed. Score parts come from its ranked twin (or the stored copy);
 *  vault-only items stay unscored (matchScore 0), which hides "Why X%?". */
export function stackPaper(i: StackItem, ranked?: RankedPaperX): ShelfPaperX {
  const source: Paper["source"] = i.origin === "sweep" ? "snapshot" : i.arxivId ? "arxiv" : "openalex";
  return {
    id: i.id, title: i.title, abstract: i.abstract, authors: [], publishedAt: i.publishedAt ?? "", tags: i.tags, upvotes: 0, url: i.url,
    source, thumbnailUrl: i.thumbnailUrl, arxivId: i.arxivId, matchScore: ranked?.matchScore ?? i.matchScore ?? 0, isExploration: false,
    breakdown: ranked?.breakdown ?? i.breakdown ?? { affinity: 0, repulsion: 0, freshness: 0, velocity: 0 }, shelf: "for-you",
    reason: i.origin === "sweep" ? "filed by today's sweep: already in your vault" : "top-ranked for you today",
  };
}

/** Today's Stack: picks 6–8 items once per local day (sweep-filed first), persists review progress in localStorage. */
export function useDailyStack(forYou: RankedPaperX[] | undefined) {
  const { status } = useKoda();
  const vault = useResource<VaultIndex>("/api/vault");
  const [state, setState] = useState<StackState>(() => freshState(localDate()));
  const [isLoaded, setLoaded] = useState(false);

  useEffect(() => {
    setState(load());
    setLoaded(true);
  }, []);

  const notes = useMemo(() => vault.data?.notes ?? [], [vault.data]);
  useEffect(() => {
    if (!isLoaded || state.items.length > 0 || !forYou || !vault.data) return;
    const run = status?.lastRun;
    const isTodaysRun = run && localDate(new Date(run.startedAt)) === state.date;
    const bySlug = new Map(notes.map((n) => [n.slug, n]));
    const sweep = isTodaysRun ? run.filed.flatMap((s) => {
          const n = bySlug.get(s);
          return n ? [fromNote(n)] : [];
        }) : [];
    const next = { ...state, items: pickStack(sweep, forYou.map(fromPaper)) };
    setState(next);
    save(next);
  }, [isLoaded, state, forYou, vault.data, notes, status?.lastRun]);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const mark = useCallback((id: string, kind: Review, slug?: string) => {
    // Shared with the learning loop: a reviewed stack card counts as seen and as a card today.
    const item = stateRef.current.items.find((i) => i.id === id);
    if (item && !stateRef.current.reviewedIds.includes(id)) {
      markSeen([id]);
      recordActivity({ kind: "card" });
      if (kind === "like") recordActivity({ kind: "like", item: { id, title: item.title, spark: spark(item.abstract) } });
    }
    setState((prev) => {
      if (!prev.items.some((i) => i.id === id)) return prev;
      const next = review(prev, id, kind, slug);
      save(next);
      return next;
    });
  }, []);

  /** After a dislike re-ranks the feed: unreviewed stack items follow the new order; reviewed ones stay put. */
  const reorder = useCallback((rankedIds: string[]) => {
    const rank = (id: string) => {
      const i = rankedIds.indexOf(id);
      return i < 0 ? rankedIds.length : i;
    };
    setState((prev) => {
      const done = prev.items.filter((i) => prev.reviewedIds.includes(i.id));
      const open = prev.items.filter((i) => !prev.reviewedIds.includes(i.id)).sort((a, b) => rank(a.id) - rank(b.id));
      const next = { ...prev, items: [...done, ...open] };
      save(next);
      return next;
    });
  }, []);

  const linkCount = useMemo(() => notes.reduce((n, x) => n + x.links.length, 0), [notes]);
  return { state, progress: progress(state), mark, reorder, notes, linkCount, reloadVault: vault.reload, isReady: state.items.length > 0 };
}
