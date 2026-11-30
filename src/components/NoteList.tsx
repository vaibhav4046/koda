import type { NoteCard } from "@/lib/types";
import { STATUS_COLOR, formatDate, isLight, spineColor } from "./libraryUtils";
import { UNDERRATED, shelfOf } from "./library/layout";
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
        const topic = shelfOf(n);
        const isUnderrated = topic === UNDERRATED;
        const spine = isUnderrated ? "#F2F5EB" : spineColor(n.slug);
        return (
          <li key={n.slug}>
            <button
              type="button"
              className={styles.cover}
              data-underrated={isUnderrated || undefined}
              data-fresh={fresh.has(n.slug) || undefined}
              data-light={isLight(spine) || undefined}
              aria-current={selected === n.slug ? "true" : undefined}
              style={{ ["--spine" as string]: spine }}
              onClick={() => onSelect(n.slug)}
            >
              <span className={styles.coverTop}>
                <span className={styles.coverTopic}>{isUnderrated ? "Underrated gem" : topic}</span>
                <span className={styles.led} style={{ background: STATUS_COLOR[n.status], boxShadow: `0 0 8px ${STATUS_COLOR[n.status]}` }} title={n.status} />
              </span>
              <span className={`serif ${styles.coverTitle}`}>{n.title}</span>
              <span className={styles.coverMeta}>
                {n.authors.slice(0, 2).join(", ")}
                {n.authors.length > 2 ? " et al." : ""}
                <span className="mono">{formatDate(n.publishedAt)}</span>
              </span>
              <span className="sr-only">status {n.status}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
