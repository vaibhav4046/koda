"use client";

import type { StackProgress } from "@/lib/feed/dailyStack";
import styles from "./Stack.module.css";

interface StackBarProps {
  progress: StackProgress;
  /** null while loading: rendered as "—", never a false 0. */
  vaultCount: number | null;
  linkCount: number | null;
  /** Changes on every Like; re-keys the counter so its pulse animation replays. */
  pulseKey: number;
  tuned: string | null;
  isDeeper: boolean;
}

/** "Daily Stack · 3/7 reviewed" with a thin progress bar and the compounding vault counter. */
export default function StackBar({ progress, vaultCount, linkCount, pulseKey, tuned, isDeeper }: StackBarProps) {
  const pct = progress.total ? Math.round((progress.reviewed / progress.total) * 100) : 0;
  return (
    <div className={styles.bar}>
      <div className={styles.row}>
        <span className={`chip ${styles.pill}`}>
          Daily Stack · {progress.reviewed}/{progress.total} reviewed
        </span>
        {tuned && <span className={`chip ${styles.tuned}`} role="status">Tuned feed: lowered {tuned}</span>}
        {isDeeper && <span className="label">Deeper archive open</span>}
        <span key={pulseKey} className={`mono ${styles.counter}`} data-pulse={pulseKey > 0 || undefined} aria-live="polite">
          <strong>{vaultCount?.toLocaleString() ?? "—"}</strong> papers · <strong>{linkCount?.toLocaleString() ?? "—"}</strong> links
        </span>
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-label="Today's stack reviewed"
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.reviewed}
      >
        <span style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
    </div>
  );
}
