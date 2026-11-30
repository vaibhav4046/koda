"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { RankedPaper } from "@/lib/types";
import { errorMessage, postJson, type FeedbackResponse } from "../api";
import type { ShelfPaperX } from "../exploreTypes";
import { useKoda } from "../KodaContext";
import { spark } from "@/lib/feed/spark";
import { markSeen, recordActivity } from "./loopStore";
import StoryCard, { type StoryEntry } from "./StoryCard";
import styles from "./Stories.module.css";

const DWELL_MS = 7000;
const HOLD_MS = 250;
const SWIPE_CLOSE_PX = 80;
const SAVED_KEY = "koda.feed.saved";

function readSaved(): string[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

interface StoryViewerProps {
  label: string;
  entries: StoryEntry[];
  onClose: () => void;
}

const paperOf = (e: StoryEntry): ShelfPaperX | null => (e.kind === "recall" ? null : e.paper);

/** Full-screen stories: tap/arrows to move, hold to pause, swipe down or Esc to close. Reduced motion: no auto-advance. */
export default function StoryViewer({ label, entries, onClose }: StoryViewerProps) {
  const { toast } = useKoda();
  const [index, setIndex] = useState(0);
  const [isPaused, setPaused] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [isReduced, setReduced] = useState(false);
  const press = useRef<{ x: number; y: number; at: number } | null>(null);
  const counted = useRef(new Set<string>());
  const closeRef = useRef<HTMLButtonElement>(null);
  const entry = entries[index];

  useEffect(() => {
    setSaved(readSaved());
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    closeRef.current?.focus();
  }, []);

  const go = useCallback(
    (step: number) => {
      const next = index + step;
      if (next >= entries.length) onClose();
      else setIndex(Math.max(0, next));
    },
    [entries.length, index, onClose],
  );

  // Seen + "cards today", once per card per viewing.
  useEffect(() => {
    if (!entry || counted.current.has(entry.id)) return;
    counted.current.add(entry.id);
    const p = paperOf(entry);
    markSeen(p ? [p.id, entry.id] : [entry.id]);
    recordActivity({ kind: "card" });
  }, [entry]);

  useEffect(() => {
    if (isReduced || isPaused) return;
    const t = window.setTimeout(() => go(1), DWELL_MS);
    return () => window.clearTimeout(t);
  }, [go, index, isPaused, isReduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const isOnControl = (e: PointerEvent) => (e.target as HTMLElement).closest("button, a, [data-no-advance]") !== null;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (isOnControl(e)) return;
    press.current = { x: e.clientX, y: e.clientY, at: Date.now() };
    setPaused(true);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    press.current = null;
    setPaused(false);
    if (!p) return;
    if (e.clientY - p.y > SWIPE_CLOSE_PX) return onClose();
    if (Date.now() - p.at > HOLD_MS) return; // that was a hold-to-pause, not a tap
    const box = e.currentTarget.getBoundingClientRect();
    go(e.clientX - box.left < box.width / 3 ? -1 : 1);
  };

  const like = async (paper: ShelfPaperX) => {
    try {
      await postJson<FeedbackResponse>("/api/explore/feedback", { paper: paper as RankedPaper, action: "like" });
      recordActivity({ kind: "like", item: { id: paper.id, title: paper.title, spark: spark(paper.summary?.join(" ") || paper.abstract) } });
      toast("Liked · taste updated");
    } catch (e: unknown) {
      toast(`Like failed: ${errorMessage(e)}`, "danger");
    }
  };

  const save = (paper: ShelfPaperX) => {
    const isAdding = !saved.includes(paper.id);
    const next = isAdding ? [...saved, paper.id] : saved.filter((id) => id !== paper.id);
    setSaved(next);
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: saved for this visit only */
    }
    if (isAdding) recordActivity({ kind: "save" });
    toast(isAdding ? "Saved for later (on this device)." : "Removed from saved.");
  };

  if (!entry) return null;
  const paper = paperOf(entry);
  return (
    <div className={styles.viewer} role="dialog" aria-modal="true" aria-label={`${label} stories`}>
      <div className={styles.frame} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => setPaused(false)} data-paused={isPaused || undefined}>
        <div className={styles.bars} aria-hidden="true">
          {entries.map((e, i) => (
            <span key={e.id} className={styles.bar}>
              <span
                className={styles.fill}
                data-state={i < index ? "done" : i === index ? (isReduced ? "done" : "live") : "todo"}
                style={i === index ? { animationDuration: `${DWELL_MS}ms`, animationPlayState: isPaused ? "paused" : "running" } : undefined}
              />
            </span>
          ))}
        </div>
        <div className={styles.viewerHead}>
          <span className={styles.viewerLabel}>{label}</span>
          <span className="mono muted">{index + 1}/{entries.length}{isPaused ? " · paused" : ""}</span>
          <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close stories">×</button>
        </div>
        <div key={entry.id} className={styles.card} aria-live="polite">
          <StoryCard entry={entry} isSaved={!!paper && saved.includes(paper.id)} onLike={(p) => void like(p)} onSave={save} />
        </div>
        <p className={`sr-only`}>Use left and right arrow keys to move, space to pause, Escape to close.</p>
      </div>
    </div>
  );
}
