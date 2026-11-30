"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useResource } from "./api";
import type { VaultIndex } from "./api";
import Icon from "./Icon";
import NoteList from "./NoteList";
import NotePanel from "./NotePanel";
import { hasWebGL } from "./libraryUtils";
import styles from "./Library.module.css";

const Bookshelf3D = dynamic(() => import("./Bookshelf3D"), {
  ssr: false,
  loading: () => <div className={`skeleton ${styles.canvasWrap}`} aria-busy="true" aria-label="Loading 3D shelf" />,
});

type Mode = "3d" | "list";
const MOBILE_QUERY = "(max-width: 639px)";

export default function LibraryView() {
  const { data, error, isLoading, reload } = useResource<VaultIndex>("/api/vault");
  const [mode, setMode] = useState<Mode | null>(null);
  const [canUse3d, setCanUse3d] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const gl = hasWebGL();
    setCanUse3d(gl);
    setMode(gl && !window.matchMedia(MOBILE_QUERY).matches ? "3d" : "list");
  }, []);

  const close = useCallback(() => setSelected(null), []);
  const notes = data?.notes ?? [];
  const counts = notes.reduce<Record<string, number>>((acc, n) => ({ ...acc, [n.status]: (acc[n.status] ?? 0) + 1 }), {});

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
    if (mode === "3d") return <Bookshelf3D notes={notes} selected={selected} onSelect={setSelected} />;
    if (mode === "list") return <NoteList notes={notes} selected={selected} onSelect={setSelected} />;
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
            {notes.length} notes
            {(["unread", "briefed", "cited"] as const).map((s) => (
              <span key={s}>
                {" · "}
                {counts[s] ?? 0} {s}
              </span>
            ))}
          </p>
        </div>
        <div className={styles.segment} role="group" aria-label="Library view mode">
          <button
            type="button"
            aria-pressed={mode === "3d"}
            disabled={!canUse3d}
            title={canUse3d ? "3D shelf" : "WebGL unavailable"}
            onClick={() => setMode("3d")}
          >
            <Icon name="cube" size={14} /> 3D
          </button>
          <button type="button" aria-pressed={mode === "list"} onClick={() => setMode("list")}>
            <Icon name="list" size={14} /> List
          </button>
        </div>
      </header>

      <div className={styles.stage}>
        <div className={styles.main}>{body}</div>
        {selected && <NotePanel key={selected} slug={selected} onClose={close} onSelect={setSelected} notes={notes} />}
      </div>
    </section>
  );
}
