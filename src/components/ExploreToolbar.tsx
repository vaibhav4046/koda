import type { ExploreResponse, TasteTopic } from "@/lib/types";
import { pct } from "./ScoreBreakdown";
import styles from "./Explore.module.css";

export type Filter = "foryou" | "trending" | "topics";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "foryou", label: "For you" },
  { id: "trending", label: "Trending" },
  { id: "topics", label: "Your topics" },
];

interface ExploreToolbarProps {
  filter: Filter;
  onFilter: (f: Filter) => void;
  taste: TasteTopic[];
  sources: ExploreResponse["sources"];
}

const SOURCE_DOT: Record<string, string> = { live: "dot dot-live", cached: "dot", snapshot: "dot", failed: "dot" };

export default function ExploreToolbar({ filter, onFilter, taste, sources }: ExploreToolbarProps) {
  const maxWeight = Math.max(...taste.map((t) => Math.abs(t.weight)), 0.0001);
  const sourceEntries = Object.entries(sources);

  return (
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label="Feed filter">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className="chip"
            aria-pressed={filter === f.id}
            onClick={() => onFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {taste.length > 0 && (
        <div className={styles.radar} aria-label="Taste radar, top topics">
          <span className="label">Taste</span>
          {taste.map((t) => (
            <span key={t.topic} className={styles.tastePill}>
              <span>{t.topic}</span>
              <span className={styles.tasteTrack} aria-hidden="true">
                <span style={{ width: `${(Math.abs(t.weight) / maxWeight) * 100}%` }} />
              </span>
              <span className="mono muted">{pct(t.weight)}</span>
            </span>
          ))}
        </div>
      )}

      {sourceEntries.length > 0 && (
        <ul className={styles.sources} aria-label="Source health">
          {sourceEntries.map(([name, state]) => (
            <li key={name} className={state === "failed" ? styles.sourceFailed : undefined}>
              <span className={SOURCE_DOT[state] ?? "dot"} aria-hidden="true" />
              <span>{name}</span>
              <span className="mono">{state}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
