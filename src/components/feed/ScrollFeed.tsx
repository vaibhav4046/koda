"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { sendSignal } from "../exploreSignals";
import type { Shelf, ShelfPaperX } from "../exploreTypes";
import { useKoda } from "../KodaContext";
import { safeUrl } from "../PaperVisual";
import FeedCard, { type FeedAction } from "./FeedCard";
import FlipCard from "./FlipCard";
import type { StudyCard } from "./useStudyCards";
import { useDwell, verdictFor } from "./useDwell";
import { useFeedQueue } from "./useFeedQueue";
import { recordActivity } from "./loopStore";
import styles from "./Feed.module.css";

const SAVED_KEY = "koda.feed.saved";
const LOAD_AHEAD = 3;

function readSaved(): string[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Slotted = ShelfPaperX & { slot: Shelf };

interface ScrollFeedProps {
  items: Slotted[];
  /** Like / Not for me: posting, toasts and stack progress live with the caller. */
  onFeedback: (paper: ShelfPaperX, action: "like" | "dislike") => Promise<void>;
  /** Called once per card when it leaves the screen (stack: counts as "seen"). */
  onSeen?: (paper: ShelfPaperX) => void;
  onNearEnd?: () => void;
  /** Rendered as the last full screen (the stack's finish card). */
  footer?: ReactNode;
  /** Recall cards slotted in after every QUIZ_EVERY papers. */
  studyCards?: StudyCard[];
  onStudy?: (card: StudyCard) => void;
}

const QUIZ_EVERY = 5;

/** Infinite mode: interleaved shelves, prefetching the next page. Only mounted after "Browse deeper archive". */
export function InfiniteFeed({ onFeedback, studyCards, onStudy }: Pick<ScrollFeedProps, "onFeedback" | "studyCards" | "onStudy">) {
  const { items, error, isLoading, more } = useFeedQueue();
  if (isLoading) return <div className={`skeleton ${styles.loading}`} aria-busy="true" aria-label="Loading your feed" />;
  if (items.length === 0) return <p className="empty">{error ? `Could not load the feed: ${error}` : "Nothing to scroll yet. Run a watch from Today."}</p>;
  return <ScrollFeed items={items} onFeedback={onFeedback} onNearEnd={more} studyCards={studyCards} onStudy={onStudy} />;
}

/** Reels-style feed: one paper per screen, dwell/skip signals, keys j/k/l. */
export default function ScrollFeed({ items, onFeedback, onSeen, onNearEnd, footer, studyCards = [], onStudy }: ScrollFeedProps) {
  const { toast } = useKoda();
  const [saved, setSaved] = useState<string[]>([]);
  const scroller = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onSeenRef = useRef(onSeen);
  onSeenRef.current = onSeen;

  useEffect(() => setSaved(readSaved()), []);

  const onLeave = useCallback((id: string, dwellMs: number) => {
    const position = itemsRef.current.findIndex((p) => p.id === id);
    if (position < 0) return;
    onSeenRef.current?.(itemsRef.current[position]);
    const verdict = verdictFor(dwellMs);
    if (verdict) sendSignal(itemsRef.current[position], verdict, position);
  }, []);
  const { rootRef, observe, activeId } = useDwell(onLeave);
  const activeIndex = items.findIndex((p) => p.id === activeId);

  useEffect(() => {
    if (onNearEnd && items.length > 0 && activeIndex >= items.length - LOAD_AHEAD) onNearEnd();
  }, [activeIndex, items.length, onNearEnd]);

  const step = useCallback((dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ top: dir * el.clientHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  const act = useCallback(
    async (paper: ShelfPaperX, action: FeedAction) => {
      const position = itemsRef.current.findIndex((p) => p.id === paper.id);
      if (action === "open") {
        sendSignal(paper, "open", position);
        const url = safeUrl(paper.url);
        if (url) window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      if (action === "save") {
        const next = saved.includes(paper.id) ? saved.filter((id) => id !== paper.id) : [...saved, paper.id];
        setSaved(next);
        try {
          window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
        } catch {
          /* storage blocked: the save still counts as a light positive signal */
        }
        if (next.includes(paper.id)) {
          sendSignal(paper, "open", position);
          recordActivity({ kind: "save" });
        }
        toast(next.includes(paper.id) ? "Saved for later (on this device)." : "Removed from saved.");
        return;
      }
      if (action === "dislike") step(1);
      await onFeedback(paper, action);
    },
    [onFeedback, saved, step, toast],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || t?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "j") step(1);
      else if (e.key === "k") step(-1);
      else if (e.key === "l" && activeIndex >= 0) void act(items[activeIndex], "like");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act, activeIndex, items, step]);

  const setScroller = useCallback(
    (el: HTMLDivElement | null) => {
      scroller.current = el;
      rootRef(el);
    },
    [rootRef],
  );

  return (
    <div className={styles.wrap}>
      <p className={`mono ${styles.hint}`}>
        <kbd>j</kbd>/<kbd>k</kbd> next/previous · <kbd>l</kbd> like · {activeIndex + 1} / {items.length}
        {saved.length > 0 && ` · ${saved.length} saved`}
      </p>
      <div ref={setScroller} className={styles.scroller} tabIndex={0} aria-label="Paper feed, one paper per screen">
        {items.map((p, i) => {
          const quiz = (i + 1) % QUIZ_EVERY === 0 ? studyCards[(i + 1) / QUIZ_EVERY - 1] : undefined;
          return (
            <Fragment key={p.id}>
              <FeedCard paper={p} isSaved={saved.includes(p.id)} isActive={p.id === activeId} register={observe} onAction={act} />
              {quiz && onStudy && <FlipCard card={quiz} onEngage={onStudy} />}
            </Fragment>
          );
        })}
        {footer}
      </div>
    </div>
  );
}
