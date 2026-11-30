import type { ExploreResponse, TasteTopic } from "@/lib/types";
import type { Shelf } from "./exploreTypes";
import { pct } from "./ScoreBreakdown";
import styles from "./Explore.module.css";

export type ExploreMode = "grid" | "scroll";

const SHELF_CHIPS: { id: Shelf; label: string }[] = [
  { id: "for-you", label: "For you" },
  { id: "underrated", label: "Underrated" },
  { id: "new", label: "New" },
  { id: "popular", label: "Popular" },
  { id: "classic", label: "Classic" },
  { id: "blogs", label: "Blogs & articles" },
];

interface ExploreToolbarProps {
  shelf: Shelf;
  onShelf: (s: Shelf) => void;
  mode: ExploreMode;
  onMode: (m: ExploreMode) => void;
  /** Shelves are part of the deeper archive; before that the view shows only Today's Stack. */
  isDeeper: boolean;
  taste: TasteTopic[];
  sources: ExploreResponse["sources"];
}

const SOURCE_DOT: Record<string, string> = { live: "dot dot-live", cached: "dot", snapshot: "dot", failed: "dot" };

export default function ExploreToolbar({ shelf, onShelf, mode, onMode, isDeeper, taste, sources }: ExploreToolbarProps) {
  const maxWeight = Math.max(...taste.map((t) => Math.abs(t.weight)), 0.0001);
  const sourceEntries = Object.entries(sources);

  return (
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label="View">
        {(["grid", "scroll"] as const).map((m) => (
          <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => onMode(m)}>
            {m === "grid" ? "Grid" : "Scroll"}
          </button>
        ))}
      </div>

      {!isDeeper ? (
        <span className="label">Today&apos;s stack</span>
      ) : mode === "grid" ? (
        <div className={styles.filters} role="group" aria-label="Shelf">
          {SHELF_CHIPS.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={shelf === f.id} onClick={() => onShelf(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      ) : (
        <span className="label">Mixed: for you · underrated · new · popular · classic</span>
      )}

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
