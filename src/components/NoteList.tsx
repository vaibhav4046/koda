import type { NoteCard } from "@/lib/types";
import { STATUS_COLOR, noteCover } from "./libraryUtils";
import { UNDERRATED, shelfOf } from "./library/layout";
import CoverArt from "./covers/CoverArt";
import styles from "./library/Covers.module.css";

interface NoteListProps {
  notes: NoteCard[];
  selected: string | null;
  fresh: Set<string>;
  onSelect: (slug: string) => void;
}

/** 2D library: a grid of book covers (default under 640px and whenever WebGL is unavailable). */
export default function NoteList({ notes, selected, fresh, onSelect }: NoteListProps) {
  if (notes.length === 0) return <div className="empty">No books match these filters.</div>;
  return (
    <ul className={styles.grid} aria-label="Library books">
      {notes.map((n) => {
        const isUnderrated = shelfOf(n) === UNDERRATED;
        return (
          <li key={n.slug}>
            <button
              type="button"
              className={styles.cover}
              data-fresh={fresh.has(n.slug) || undefined}
              aria-current={selected === n.slug ? "true" : undefined}
              onClick={() => onSelect(n.slug)}
            >
              <CoverArt input={noteCover(n, isUnderrated)} className={styles.coverArt} />
              <span className={styles.led} style={{ background: STATUS_COLOR[n.status], boxShadow: `0 0 8px ${STATUS_COLOR[n.status]}` }} title={n.status} />
              <span className="sr-only">
                {n.title}, {isUnderrated ? "underrated gem, " : ""}status {n.status}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
