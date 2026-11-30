"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useResource } from "./api";
import type { VaultIndex } from "./api";
import Icon from "./Icon";
import NoteList from "./NoteList";
import NotePanel from "./NotePanel";
import { hasWebGL } from "./libraryUtils";
import LibraryToolbar from "./library/LibraryToolbar";
import { EMPTY_FILTER, applyFilter, filedToday, isFilterActive, topicsOf, type LibraryFilter } from "./library/filters";
import styles from "./Library.module.css";

const Bookshelf3D = dynamic(() => import("./Bookshelf3D"), {
  ssr: false,
  loading: () => <div className={`skeleton ${styles.canvasWrap}`} aria-busy="true" aria-label="Loading the reading room" />,
});

type Mode = "3d" | "list";
const MOBILE_QUERY = "(max-width: 639px)";

export default function LibraryView() {
  const { data, error, isLoading, reload } = useResource<VaultIndex>("/api/vault");
  const [mode, setMode] = useState<Mode | null>(null);
  const [canUse3d, setCanUse3d] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<LibraryFilter>(EMPTY_FILTER);

  useEffect(() => {
    const gl = hasWebGL();
    setCanUse3d(gl);
    setMode(gl && !window.matchMedia(MOBILE_QUERY).matches ? "3d" : "list");
  }, []);

  const close = useCallback(() => setSelected(null), []);
  const notes = useMemo(() => data?.notes ?? [], [data]);
  const filtered = useMemo(() => applyFilter(notes, filter), [notes, filter]);
  const matches = useMemo(() => (isFilterActive(filter) ? new Set(filtered.map((n) => n.slug)) : null), [filter, filtered]);
  const fresh = useMemo(() => filedToday(notes), [notes]);
  const topics = useMemo(() => topicsOf(notes), [notes]);
  const counts = notes.reduce<Record<string, number>>((acc, n) => ({ ...acc, [n.status]: (acc[n.status] ?? 0) + 1 }), {});
  const preloaded = notes.filter((n) => n.tags.includes("preloaded")).length;

  const toolbar = <LibraryToolbar filter={filter} topics={topics} shown={filtered.length} onChange={setFilter} />;

  const body = (() => {
    if (isLoading && !data) return <div className={`skeleton ${styles.canvasWrap}`} aria-busy="true" />;
    if (error && !data)
      return (
        <div className="empty">
          <p className="error-line">Vault unavailable: {error}</p>
          <button type="button" className="btn btn-sm" onClick={reload} style={{ marginTop: 12 }}>
            <Icon name="refresh" size={14} /> Retry
          </button>
        </div>
      );
    if (notes.length === 0) return <div className="empty">No notes in the vault yet. Run a watch from Today to file papers.</div>;
    if (mode === "3d") return <Bookshelf3D notes={notes} matches={matches} fresh={fresh} selected={selected} onSelect={setSelected} />;
    if (mode === "list") return <NoteList notes={filtered} selected={selected} fresh={fresh} onSelect={setSelected} />;
    return null;
  })();

  return (
    <section className={styles.view} aria-labelledby="library-heading">
      <header className={styles.head}>
        <div className={styles.headText}>
          <h1 id="library-heading" className="display display-section">
            Library
          </h1>
          <p className={`mono ${styles.counts}`}>
            {data ? notes.length : "—"} books
            {data && (["unread", "briefed", "cited"] as const).map((s) => (
              <span key={s}>
                {" · "}
                {counts[s] ?? 0} {s}
              </span>
            ))}
            {preloaded > 0 && <span title="Bulk-loaded by the operator, not filed by the autonomous agent"> · {preloaded} preloaded</span>}
            {fresh.size > 0 && <span> · {fresh.size} new today</span>}
          </p>
        </div>
        <div className={styles.segment} role="group" aria-label="Library view mode">
          <button
            type="button"
            aria-pressed={mode === "3d"}
            disabled={!canUse3d}
            title={canUse3d ? "Walk-in reading room" : "WebGL unavailable"}
            onClick={() => setMode("3d")}
          >
            <Icon name="cube" size={14} /> Room
          </button>
          <button type="button" aria-pressed={mode === "list"} onClick={() => setMode("list")}>
            <Icon name="list" size={14} /> Covers
          </button>
        </div>
      </header>

      {notes.length > 0 && mode !== "3d" && toolbar}

      <div className={styles.stage}>
        <div className={styles.main}>
          {notes.length > 0 && mode === "3d" && <div className={`shell ${styles.floatBar}`}>{toolbar}</div>}
          {body}
        </div>
        {selected && <NotePanel key={selected} slug={selected} onClose={close} onSelect={setSelected} notes={notes} />}
      </div>
    </section>
  );
}
