"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { Schedule } from "@/lib/types";
import { errorMessage } from "../api";
import { formatDate } from "../format";
import { useKoda } from "../KodaContext";
import { newToday, useNotebooks } from "./useNotebooks";
import type { Notebook } from "./useNotebooks";
import styles from "./Home.module.css";

type Edit = "title" | "watch" | null;

interface NotebookCardProps {
  notebook: Notebook;
  layout: "grid" | "list";
  schedules: Schedule[];
  onOpen: () => void;
  book: ReturnType<typeof useNotebooks>;
}

const pad = (n: number): string => String(n).padStart(2, "0");

/** "daily 07:30" from the first enabled schedule: the sweep that keeps watched notebooks current. */
export function sweepTime(schedules: Schedule[]): string {
  const s = schedules.find((x) => x.enabled);
  return s ? `daily ${pad(s.hour)}:${pad(s.minute)}` : "next sweep";
}

export default function NotebookCard({ notebook: nb, layout, schedules, onOpen, book }: NotebookCardProps) {
  const { toast } = useKoda();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [edit, setEdit] = useState<Edit>(null);
  const [draft, setDraft] = useState("");
  const fresh = newToday(nb);

  const startEdit = (kind: Exclude<Edit, null>) => {
    setDraft(kind === "title" ? nb.title : (nb.watchTopic ?? ""));
    setEdit(kind);
    setMenuOpen(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await book.patch(nb.id, edit === "title" ? { title: draft } : { watchTopic: draft.trim() || null });
      setEdit(null);
    } catch (err: unknown) {
      toast(`Update failed: ${errorMessage(err)}`, "danger");
    }
  };

  const remove = async () => {
    setMenuOpen(false);
    try {
      await book.requestDelete(nb.id);
      toast(`Delete of "${nb.title}" is waiting for your approval in Agent. Notes stay in the vault.`);
    } catch (err: unknown) {
      toast(`Delete request failed: ${errorMessage(err)}`, "danger");
    }
  };

  return (
    <article className={`${styles.card} ${layout === "list" ? styles.cardRow : ""}`}>
      <button type="button" className={styles.cardOpen} onClick={onOpen} aria-label={`Open notebook ${nb.title}`}>
        <span className={styles.emoji} aria-hidden="true">
          {nb.emoji}
        </span>
        <span className={styles.cardText}>
          <span className={`serif ${styles.cardTitle}`}>{nb.title}</span>
          <span className={`mono ${styles.cardMeta}`}>
            {formatDate(nb.updatedAt)} · {nb.slugs.length} source{nb.slugs.length === 1 ? "" : "s"}
          </span>
          {nb.watchTopic && (
            <span className={styles.watch}>
              <span className="dot dot-live" aria-hidden="true" />
              Keeps itself current: watches &lsquo;{nb.watchTopic}&rsquo; · {sweepTime(schedules)}
            </span>
          )}
        </span>
        {fresh > 0 && <span className={`chip chip-leaf ${styles.badge}`}>+{fresh} new today</span>}
      </button>
      <button type="button" className={styles.menuBtn} aria-label={`More actions for ${nb.title}`} aria-expanded={isMenuOpen} onClick={() => setMenuOpen((o) => !o)}>
        ⋮
      </button>
      {isMenuOpen && (
        <div className={styles.menu} role="menu">
          <button type="button" role="menuitem" onClick={() => startEdit("title")}>Rename</button>
          <button type="button" role="menuitem" onClick={() => startEdit("watch")}>{nb.watchTopic ? "Change watch topic" : "Keep it current…"}</button>
          <button type="button" role="menuitem" className={styles.danger} onClick={() => void remove()}>Delete (needs approval)</button>
        </div>
      )}
      {edit && (
        <form className={styles.editForm} onSubmit={(e) => void submit(e)}>
          <label className="sr-only" htmlFor={`edit-${nb.id}`}>{edit === "title" ? "Notebook title" : "Watch topic"}</label>
          <input id={`edit-${nb.id}`} className="input" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={edit === "watch" ? "e.g. long-context RAG (empty to stop)" : "Title"} />
          <button type="submit" className="btn btn-primary btn-sm">Save</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>Cancel</button>
        </form>
      )}
    </article>
  );
}
