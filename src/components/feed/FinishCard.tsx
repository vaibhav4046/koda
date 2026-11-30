"use client";

import type { StackProgress } from "@/lib/feed/dailyStack";
import styles from "./Stack.module.css";

interface FinishCardProps {
  progress: StackProgress;
  likedToday: number;
  onTalk: () => void;
  onDeeper: () => void;
  /** Scroll mode renders it as one full snap screen. */
  isScreen?: boolean;
}

/** Stopping cue: the stack is done, here is what it saved you, and the next step is a conversation, not more feed. */
export default function FinishCard({ progress, likedToday, onTalk, onDeeper, isScreen = false }: FinishCardProps) {
  return (
    <section className={`${styles.finish} ${isScreen ? styles.finishScreen : ""}`} aria-labelledby="caught-up">
      <span className="dot dot-live" aria-hidden="true" />
      <h2 id="caught-up" className="display display-section">
        {progress.isDone ? "You’re caught up for today." : `That’s today’s stack (${progress.reviewed}/${progress.total} reviewed).`}
      </h2>
      <p className={styles.receipt}>
        Saved <strong>{likedToday}</strong> {likedToday === 1 ? "paper" : "papers"} to your library · Skipped{" "}
        <strong>~{progress.pagesSkipped.toLocaleString()}</strong> pages of raw PDFs
      </p>
      <p className="mono muted">Page counts are estimates from abstract length (~), not real PDF page numbers.</p>
      <div className={styles.finishActions}>
        <button type="button" className="btn btn-primary" onClick={onTalk} disabled={likedToday === 0} title={likedToday === 0 ? "Like a paper first so the call has something to ground on" : undefined}>
          Talk through today&apos;s picks
        </button>
        <button type="button" className="btn" onClick={onDeeper}>Browse deeper archive</button>
      </div>
    </section>
  );
}
