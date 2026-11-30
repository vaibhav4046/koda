import type { NoteCard } from "@/lib/types";
import { STATUS_COLOR, formatDate, spineColor } from "./libraryUtils";
import styles from "./Library.module.css";

interface NoteListProps {
  notes: NoteCard[];
  selected: string | null;
  onSelect: (slug: string) => void;
}

export default function NoteList({ notes, selected, onSelect }: NoteListProps) {
  return (
    <ul className={styles.list} aria-label="Vault notes">
      {notes.map((n) => (
        <li key={n.slug}>
          <button
            type="button"
            className={styles.row}
            aria-current={selected === n.slug ? "true" : undefined}
            onClick={() => onSelect(n.slug)}
          >
            <span className={styles.spineMark} style={{ background: spineColor(n.tags[0]) }} aria-hidden />
            <span
              className={styles.led}
              style={{ background: STATUS_COLOR[n.status], boxShadow: `0 0 8px ${STATUS_COLOR[n.status]}` }}
              title={n.status}
            />
            <span className={styles.rowMain}>
              <span className={`serif ${styles.rowTitle}`}>{n.title}</span>
              <span className={styles.rowMeta}>
                {n.authors.slice(0, 2).join(", ")}
                {n.authors.length > 2 ? " et al." : ""}
              </span>
            </span>
            {n.tags[0] && <span className={`chip ${styles.rowTag}`}>{n.tags[0]}</span>}
            <span className={`mono ${styles.rowDate}`}>{formatDate(n.publishedAt)}</span>
            <span className="sr-only">status {n.status}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
