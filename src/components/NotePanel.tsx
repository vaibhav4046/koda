"use client";

import { useEffect, useRef, useState } from "react";
import type { NoteCard, VaultNote } from "@/lib/types";
import { useResource } from "./api";
import Icon from "./Icon";
import Markdown from "./Markdown";
import { CiteButtons, Frontmatter, Validity } from "./NoteMeta";
import { useKoda } from "./KodaContext";
import { STATUS_COLOR, formatDate, slugifyTarget } from "./libraryUtils";
import FullText from "./library/FullText";
import styles from "./Library.module.css";
import readerStyles from "./library/Reader.module.css";

interface NotePanelProps {
  slug: string;
  onClose: () => void;
  onSelect: (slug: string) => void;
  /** Vault index, used to find the note that supersedes this one. */
  notes?: NoteCard[];
}

function NoteBody({ note, notes, onSelect }: { note: VaultNote; notes: NoteCard[]; onSelect: (slug: string) => void }) {
  const { openStudio } = useKoda();
  const meta = [note.authors.slice(0, 3).join(", ") + (note.authors.length > 3 ? " et al." : ""), formatDate(note.publishedAt), note.source]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <header className={styles.panelHead}>
        <span className={styles.statusLine}>
          <span className={styles.led} style={{ background: STATUS_COLOR[note.status] }} aria-hidden />
          <span className="label">{note.status}</span>
          {note.noveltyDelta > 0 && <span className="mono muted">novelty +{note.noveltyDelta.toFixed(2)}</span>}
        </span>
        <h2 className={`serif ${styles.panelTitle}`}>{note.title}</h2>
        <p className={styles.panelMeta}>{meta}</p>
        <Validity note={note} notes={notes} onSelect={onSelect} />
        <Frontmatter note={note} />
        {note.tags.length > 0 && (
          <div className={styles.tagRow}>
            {note.tags.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>
        )}
        <div className={styles.panelActions}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openStudio([note.slug])}>
            Ask about this
          </button>
          {note.url && (
            <a className="btn btn-sm" href={note.url} target="_blank" rel="noopener noreferrer">
              <Icon name="external" size={14} />
              Source
            </a>
          )}
          {note.arxivId && (
            <a className="btn btn-sm" href={`https://arxiv.org/abs/${encodeURIComponent(note.arxivId)}`} target="_blank" rel="noopener noreferrer">
              <Icon name="external" size={14} />
              arXiv
            </a>
          )}
        </div>
        {(note.doi || note.arxivId) && <CiteButtons slug={note.slug} />}
      </header>

      {note.summary && (
        <section className={styles.summary} aria-label="Summary">
          <span className="label">Summary</span>
          <p>{note.summary}</p>
        </section>
      )}

      {note.body.trim() && <Markdown text={note.body} onWikilink={(t) => onSelect(slugifyTarget(t))} />}

      <section className={styles.backlinks} aria-label="Backlinks">
        <span className="label">Backlinks</span>
        {note.backlinks.length === 0 ? (
          <p className="muted">No notes link here yet.</p>
        ) : (
          <div className={styles.tagRow}>
            {note.backlinks.map((b) => (
              <button key={b} type="button" className="chip chip-glow" onClick={() => onSelect(slugifyTarget(b))}>
                {b}
              </button>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function NotePanel({ slug, onClose, onSelect, notes = [] }: NotePanelProps) {
  const { data, error, isLoading } = useResource<VaultNote>(`/api/vault/${encodeURIComponent(slug)}`);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"notes" | "paper">("notes");
  const canRead = Boolean(data?.arxivId);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside className={styles.panel} role="dialog" aria-label="Vault note">
      <div className={styles.panelBar}>
        <span className="label mono">{slug}</span>
        <button ref={closeRef} type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close note">
          <Icon name="x" size={16} />
        </button>
      </div>
      {canRead && (
        <div className={readerStyles.readerTabs} role="tablist" aria-label="Reader">
          <button type="button" role="tab" aria-selected={tab === "notes"} onClick={() => setTab("notes")}>
            Notes
          </button>
          <button type="button" role="tab" aria-selected={tab === "paper"} onClick={() => setTab("paper")}>
            Read full paper
          </button>
        </div>
      )}
      <div ref={scrollRef} className={styles.panelScroll}>
        {isLoading && (
          <div className={styles.panelSkeleton} aria-busy="true">
            <div className="skeleton" style={{ height: 14, width: "30%" }} />
            <div className="skeleton" style={{ height: 34, width: "90%" }} />
            <div className="skeleton" style={{ height: 120 }} />
          </div>
        )}
        {error && !data && <p className="error-line">Could not load note: {error}</p>}
        {data && (tab === "paper" && canRead ? <FullText slug={slug} scrollRef={scrollRef} /> : <NoteBody note={data} notes={notes} onSelect={onSelect} />)}
      </div>
    </aside>
  );
}
