import type { ScoreBreakdown as Breakdown } from "@/lib/types";
import styles from "./Explore.module.css";

/** Scores may arrive as 0..1 or 0..100; normalise to a whole percent. */
export function pct(v: number): number {
  return Math.round(Math.abs(v) <= 1 ? v * 100 : v);
}

const ROWS: { key: keyof Breakdown; label: string }[] = [
  { key: "affinity", label: "Affinity" },
  { key: "repulsion", label: "Repulsion" },
  { key: "freshness", label: "Freshness" },
  { key: "velocity", label: "Velocity" },
];

export default function ScoreBreakdown({ breakdown }: { breakdown: Breakdown }) {
  return (
    <dl className={styles.breakdown}>
      {ROWS.map(({ key, label }) => {
        const value = Math.min(100, Math.abs(pct(breakdown[key] ?? 0)));
        const isNegative = key === "repulsion";
        return (
          <div key={key} className={styles.bdRow}>
            <dt>{label}</dt>
            <dd>
              <span className={styles.bdTrack}>
                <span
                  className={`${styles.bdFill} ${isNegative ? styles.bdNeg : ""}`}
                  style={{ width: `${value}%` }}
                />
              </span>
              <span className="mono">
                {isNegative && value > 0 ? "−" : ""}
                {value}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

const PREDICTED: { key: "like" | "open" | "skip"; label: string }[] = [
  { key: "like", label: "Like" },
  { key: "open", label: "Open" },
  { key: "skip", label: "Skip" },
];

/** Predicted engagement probabilities from the ranker (optional upstream field). */
export function PredictedBars({ predicted }: { predicted: { like: number; open: number; skip: number } }) {
  return (
    <dl className={styles.breakdown}>
      {PREDICTED.map(({ key, label }) => {
        const value = Math.min(100, Math.max(0, pct(predicted[key] ?? 0)));
        return (
          <div key={key} className={styles.bdRow}>
            <dt>{label}</dt>
            <dd>
              <span className={styles.bdTrack}>
                <span className={`${styles.bdFill} ${key === "skip" ? styles.bdNeg : ""}`} style={{ width: `${value}%` }} />
              </span>
              <span className="mono">{value}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
