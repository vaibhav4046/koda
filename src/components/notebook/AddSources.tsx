"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { NoteCard } from "@/lib/types";
import { errorMessage, postJson } from "../api";
import { useKoda } from "../KodaContext";
import styles from "./Workspace.module.css";

export type AddMode = "library" | "link" | "note";

type IngestResult =
  | { status: "filed"; slug: string }
  | { status: "pending_approval"; approvalId: string; slug: string }
  | { status: "blocked"; reason: string };

const ARXIV_ID = /^(\d{4}\.\d{4,5})(v\d+)?$/;

/** A bare arXiv id becomes an abs URL; anything else must already be an arxiv.org link (the ingest route checks). */
export const toArxivUrl = (input: string): string => {
  const id = ARXIV_ID.exec(input.trim())?.[1];
  return id ? `https://arxiv.org/abs/${id}` : input.trim();
};

interface AddSourcesProps {
  mode: AddMode;
  onMode: (m: AddMode) => void;
  candidates: NoteCard[];
  onAdd: (slugs: string[]) => Promise<void>;
  onClose: () => void;
}

const MODES: { id: AddMode; label: string }[] = [
  { id: "library", label: "From library" },
  { id: "link", label: "arXiv link or id" },
  { id: "note", label: "Write a note" },
];

export default function AddSources({ mode, onMode, candidates, onAdd, onClose }: AddSourcesProps) {
  const { toast } = useKoda();
  const [picked, setPicked] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [link, setLink] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [isBusy, setBusy] = useState(false);

  const ingest = async (body: { title: string; url?: string; text?: string }) => {
    const res = await postJson<IngestResult>("/api/vault", body);
    if (res.status === "blocked") throw new Error(`Policy blocked it: ${res.reason}`);
    if (res.status === "pending_approval") toast("Already in the vault; added the existing note. An overwrite is waiting for approval.");
    return res.slug;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "library") await onAdd(picked);
      if (mode === "link") await onAdd([await ingest({ title: "arXiv import", url: toArxivUrl(link) })]);
      if (mode === "note") await onAdd([await ingest({ title: title.trim(), text })]);
      onClose();
    } catch (err: unknown) {
      toast(`Could not add source: ${errorMessage(err)}`, "danger");
    } finally {
      setBusy(false);
    }
  };

  const f = filter.trim().toLowerCase();
  const visible = candidates.filter((n) => !f || n.title.toLowerCase().includes(f) || n.tags.some((t) => t.includes(f)));
  const canSubmit = mode === "library" ? picked.length > 0 : mode === "link" ? link.trim().length > 0 : title.trim().length >= 2 && text.trim().length > 0;

  return (
    <form className={styles.adder} onSubmit={(e) => void submit(e)}>
      <div className={styles.adderModes} role="tablist" aria-label="Add sources from">
        {MODES.map((m) => (
          <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} className="chip" onClick={() => onMode(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      {mode === "library" && (
        <>
          <input className="input" type="search" placeholder="Filter the library" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter the library" />
          <ul className={styles.pickList}>
            {visible.length === 0 && <li className="muted">Every library note is already here.</li>}
            {visible.map((n) => (
              <li key={n.slug}>
                <label className={styles.source}>
                  <input type="checkbox" checked={picked.includes(n.slug)} onChange={() => setPicked((p) => (p.includes(n.slug) ? p.filter((s) => s !== n.slug) : [...p, n.slug]))} />
                  <span className={styles.sourceName}>{n.title}</span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
      {mode === "link" && (
        <input className="input" placeholder="2310.11511 or https://arxiv.org/abs/2310.11511" value={link} onChange={(e) => setLink(e.target.value)} aria-label="arXiv link or id" />
      )}
      {mode === "note" && (
        <>
          <input className="input" placeholder="Note title" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Note title" />
          <textarea className="input" rows={4} placeholder="Paste text or write your note" value={text} onChange={(e) => setText(e.target.value)} aria-label="Note text" />
        </>
      )}
      <div className={styles.adderActions}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={!canSubmit || isBusy}>
          {isBusy && <span className="spinner" aria-hidden="true" />}
          {mode === "library" ? `Add ${picked.length || ""}`.trim() : mode === "link" ? "Import paper" : "Save note"}
        </button>
      </div>
    </form>
  );
}
