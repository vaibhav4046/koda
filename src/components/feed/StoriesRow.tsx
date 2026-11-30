"use client";

import { useEffect, useRef, useState } from "react";
import type { NoteCard } from "@/lib/types";
import type { Notebook } from "@/lib/notebooks";
import { localDate } from "@/lib/feed/dailyStack";
import { likedLastWeek, progressLine } from "@/lib/feed/loop";
import { insertSurprises, surprisePool } from "@/lib/feed/surprise";
import type { ShelfPaperX } from "../exploreTypes";
import { LOOP_EVENT, readActivity } from "./loopStore";
import type { StoryEntry } from "./StoryCard";
import StoryViewer from "./StoryViewer";
import { useStories, type StoryBubble } from "./useStories";
import styles from "./Stories.module.css";

interface StoriesRowProps {
  notebooks: Notebook[];
  notes: NoteCard[];
}

/** Opened bubble's items, then the following bubbles' (auto-advance), with an honest surprise every 5–7 cards. */
function buildSequence(bubbles: StoryBubble[], from: number, gems: ShelfPaperX[], fresh: ShelfPaperX[], notes: NoteCard[]): StoryEntry[] {
  const ids = new Set<string>();
  const papers: StoryEntry[] = bubbles.slice(from).flatMap((b) =>
    b.items.flatMap((paper) => (ids.has(paper.id) ? [] : (ids.add(paper.id), [{ kind: "paper" as const, id: paper.id, paper }]))),
  );
  const pool = surprisePool({
    gems: gems.filter((g) => !ids.has(g.id)),
    fresh,
    notes,
    liked: likedLastWeek(readActivity(), localDate()),
  });
  return insertSurprises(papers, pool);
}

/** Home header: gentle streak line, "N new since …" pill, and a stories row of today's updates. */
export default function StoriesRow({ notebooks, notes }: StoriesRowProps) {
  const stories = useStories(notebooks, notes);
  const [open, setOpen] = useState<{ label: string; entries: StoryEntry[] } | null>(null);
  const [line, setLine] = useState("");
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => setLine(progressLine(readActivity(), localDate()));
    read();
    window.addEventListener(LOOP_EVENT, read);
    return () => window.removeEventListener(LOOP_EVENT, read);
  }, []);

  const openAt = (i: number) => {
    const entries = buildSequence(stories.bubbles, i, stories.gems, stories.fresh, notes);
    if (entries.length) setOpen({ label: stories.bubbles[i].label, entries });
  };

  const jump = () => {
    rowRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    const first = stories.bubbles.findIndex((b) => b.unseenCount > 0);
    rowRef.current?.querySelectorAll<HTMLButtonElement>("button")[Math.max(0, first)]?.focus();
  };

  return (
    <div className={styles.loop}>
      <div className={styles.loopHead}>
        {line && <p className={`mono ${styles.streak}`} aria-live="polite">{line}</p>}
        {stories.newCount > 0 && (
          <button type="button" className={styles.pill} onClick={jump}>
            <span className={styles.dot} aria-hidden="true" />
            {stories.newCount} new since {stories.since}
          </button>
        )}
      </div>
      {stories.error && <p className="error-line">{stories.error}</p>}
      <div ref={rowRef} className={styles.row} role="list" aria-label="Today's updates" aria-busy={stories.isLoading}>
        {stories.isLoading && [0, 1, 2, 3].map((i) => <span key={i} className={`skeleton ${styles.ghost}`} role="listitem" />)}
        {stories.bubbles.map((b, i) => (
          <div key={b.key} role="listitem">
            <button type="button" className={styles.bubble} data-unseen={b.unseenCount > 0 || undefined} onClick={() => openAt(i)}
              aria-label={`${b.label}: ${b.unseenCount > 0 ? `${b.unseenCount} new` : "all seen, replay"}`}>
              <span className={styles.ring}>
                <span className={styles.face}>{b.label.slice(0, 2)}</span>
              </span>
              <span className={styles.bubbleLabel}>
                {b.label}{b.unseenCount > 0 ? ` · ${b.key === "notebooks" ? "+" : ""}${b.unseenCount}` : ""}
              </span>
            </button>
          </div>
        ))}
      </div>
      {open && <StoryViewer label={open.label} entries={open.entries} onClose={() => setOpen(null)} />}
    </div>
  );
}
