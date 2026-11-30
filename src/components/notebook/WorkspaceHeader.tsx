"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { errorMessage } from "../api";
import Icon from "../Icon";
import { useKoda } from "../KodaContext";
import type { OpenNotebook } from "../KodaContext";
import { sweepTime } from "./NotebookCard";
import { useNotebooks } from "./useNotebooks";
import styles from "./Workspace.module.css";

interface WorkspaceHeaderProps {
  notebook: OpenNotebook;
  sourceCount: number;
  isSaved: boolean;
  onSave: () => void;
  book: ReturnType<typeof useNotebooks>;
}

export default function WorkspaceHeader({ notebook, sourceCount, isSaved, onSave, book }: WorkspaceHeaderProps) {
  const { setTab, status, toast } = useKoda();
  const [title, setTitle] = useState<string | null>(null);

  const rename = async (e: FormEvent) => {
    e.preventDefault();
    if (!notebook.id || title === null) return;
    try {
      await book.patch(notebook.id, { title });
    } catch (err: unknown) {
      toast(`Rename failed: ${errorMessage(err)}`, "danger");
    }
    setTitle(null);
  };

  return (
    <header className={styles.head}>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTab("home")} aria-label="Back to notebooks">
        <Icon name="chevronRight" size={14} className={styles.back} /> Notebooks
      </button>
      <span className={styles.headEmoji} aria-hidden="true">
        {notebook.emoji}
      </span>
      <div className={styles.headText}>
        {title !== null ? (
          <form onSubmit={(e) => void rename(e)} className={styles.rename}>
            <label htmlFor="nb-title" className="sr-only">Notebook title</label>
            <input id="nb-title" className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} onBlur={(e) => void rename(e)} />
          </form>
        ) : (
          <h1 className={styles.headTitle}>
            {isSaved ? (
              <button type="button" className={styles.titleBtn} onClick={() => setTitle(notebook.title)} title="Rename">
                {notebook.title}
              </button>
            ) : (
              notebook.title
            )}
          </h1>
        )}
        <p className={styles.headMeta}>
          {sourceCount} source{sourceCount === 1 ? "" : "s"}
          {notebook.watchTopic && (
            <span className={styles.headWatch}>
              <span className="dot dot-live" aria-hidden="true" /> Keeps itself current: watches &lsquo;{notebook.watchTopic}&rsquo; · {sweepTime(status?.schedules ?? [])}
            </span>
          )}
          {!isSaved && <span> · Compiled scope, not saved yet</span>}
        </p>
      </div>
      {!isSaved && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onSave}>
          <Icon name="plus" size={14} /> Save as notebook
        </button>
      )}
    </header>
  );
}
