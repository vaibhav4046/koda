"use client";

import type { NoteStatus } from "@/lib/types";
import Icon from "../Icon";
import styles from "./Covers.module.css";
import type { LibraryFilter, SortKey, StatusFilter } from "./filters";
import { UNDERRATED } from "./layout";

interface Props {
  filter: LibraryFilter;
  topics: [string, number][];
  shown: number;
  onChange: (f: LibraryFilter) => void;
}

const STATUSES: StatusFilter[] = ["all", "unread", "briefed", "cited"];
const MAX_CHIPS = 12;

export default function LibraryToolbar({ filter, topics, shown, onChange }: Props) {
  const set = (patch: Partial<LibraryFilter>) => onChange({ ...filter, ...patch });

  return (
    <div className={styles.toolbar}>
      <div className={styles.toolRow}>
        <label className={styles.search}>
          <Icon name="search" size={16} />
          <span className="sr-only">Search the library</span>
          <input
            type="search"
            value={filter.query}
            placeholder="Search titles, authors, tags"
            onChange={(e) => set({ query: e.target.value })}
          />
        </label>
        <select aria-label="Status" className={styles.select} value={filter.status} onChange={(e) => set({ status: e.target.value as StatusFilter })}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "Any status" : (s satisfies NoteStatus)}
            </option>
          ))}
        </select>
        <select aria-label="Sort" className={styles.select} value={filter.sort} onChange={(e) => set({ sort: e.target.value as SortKey })}>
          <option value="newest">Newest</option>
          <option value="match">Best match</option>
        </select>
        <span className={`mono ${styles.shown}`} aria-live="polite">
          {shown} shown
        </span>
      </div>
      <div className={styles.chips} role="group" aria-label="Topic filter">
        <button type="button" className="chip" aria-pressed={filter.topic === null} onClick={() => set({ topic: null })}>
          All topics
        </button>
        {topics.slice(0, MAX_CHIPS).map(([t, n]) => (
          <button key={t} type="button" className="chip" aria-pressed={filter.topic === t} onClick={() => set({ topic: filter.topic === t ? null : t })}>
            {t === UNDERRATED ? "Underrated gems" : t} <span className="mono">{n}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
