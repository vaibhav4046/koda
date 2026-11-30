"use client";

import { useEffect, useRef, useState } from "react";
import type { NoteCard, RankedPaper } from "@/lib/types";
import { clip, sentences, spark } from "@/lib/feed/spark";
import Icon from "./Icon";
import Figures from "./library/Figures";
import PaperVisual, { formatDate, safeUrl } from "./PaperVisual";
import ScoreBreakdown, { pct } from "./ScoreBreakdown";
import styles from "./Explore.module.css";

type Busy = "like" | "dislike" | "studio" | "talk" | null;

interface PaperModalProps {
  paper: RankedPaper;
  onClose: () => void;
  onFeedback: (paper: RankedPaper, action: "like" | "dislike") => Promise<string | undefined>;
  onOpenStudio: (paper: RankedPaper) => Promise<void>;
  /** Likes (files) the paper first when it is not in the vault, then opens a call focused on it. */
  onTalk: (paper: RankedPaper) => Promise<void>;
  notes: NoteCard[];
}

/** Notes sharing a tag with the paper: the only "connection" claimed; empty means the bullet is omitted. */
function connection(paper: RankedPaper, notes: NoteCard[]): { tag: string; slugs: string[] } | null {
  const tags = new Map(paper.tags.map((t) => [t.toLowerCase(), t]));
  for (const [key, tag] of tags) {
    const slugs = notes.filter((n) => n.title !== paper.title && n.tags.some((t) => t.toLowerCase() === key)).slice(0, 3).map((n) => n.slug);
    if (slugs.length) return { tag, slugs };
  }
  return null;
}

const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

export default function PaperModal({ paper, onClose, onFeedback, onOpenStudio, onTalk, notes }: PaperModalProps) {
  const [busy, setBusy] = useState<Busy>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  const run = async (kind: Exclude<Busy, null>, fn: () => Promise<unknown>) => {
    setBusy(kind);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  const link = safeUrl(paper.url);
  const core = sentences(paper.abstract)[0];
  const fresh = spark(paper.abstract);
  const conn = connection(paper, notes);
  const score = pct(paper.matchScore);
  const authors =
    paper.authors.length > 6 ? `${paper.authors.slice(0, 6).join(", ")} et al.` : paper.authors.join(", ");

  return (
    <div className={styles.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        className={`inset ${styles.dialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="paper-modal-title"
      >
        <PaperVisual paper={paper} aspect="tall" className={styles.dialogVisual} />
        <div className={styles.dialogBody}>
          <div className={styles.dialogHead}>
            <span className="label">
              {paper.source} · {formatDate(paper.publishedAt)}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClose}
              aria-label="Close"
              data-autofocus
            >
              <Icon name="x" />
            </button>
          </div>
          <h2 id="paper-modal-title" className={`serif ${styles.dialogTitle}`}>
            {paper.title}
          </h2>
          {authors && <p className={styles.authors}>{authors}</p>}
          <div className={styles.tags}>
            <span className="chip chip-leaf mono">{score}% match</span>
            {paper.isExploration && <span className="chip chip-glow">Explore</span>}
            {paper.tags.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>
          {core && (
            <ul className={styles.post}>
              <li><strong>Core idea:</strong> {clip(core, 220)}</li>
              {fresh && !core.startsWith(fresh.replace(/…$/, "")) && <li><strong>What&apos;s new:</strong> {fresh}</li>}
              {conn && (
                <li>
                  <strong>Connection to your vault:</strong> shares “{conn.tag}” with {conn.slugs.map((s) => `[[${s}]]`).join(", ")}
                </li>
              )}
            </ul>
          )}
          <p className={styles.abstract}>{paper.abstract || "No abstract available."}</p>
          {paper.arxivId && <Figures slug="x-arxiv" arxivId={paper.arxivId} />}
          {paper.matchScore > 0 && (
            <div className={styles.dialogScore}>
              <p className="label">Why {score}%</p>
              <ScoreBreakdown breakdown={paper.breakdown} />
            </div>
          )}
          {link && (
            <a className={styles.sourceLink} href={link} target="_blank" rel="noopener noreferrer">
              Source <Icon name="external" size={13} />
            </a>
          )}
          <div className={styles.actions}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy !== null}
              onClick={() => run("like", () => onFeedback(paper, "like"))}
            >
              {busy === "like" ? <span className="spinner" /> : <Icon name="heart" />} Like
            </button>
            <button
              type="button"
              className="btn"
              title="See fewer like this"
              disabled={busy !== null}
              onClick={() => run("dislike", () => onFeedback(paper, "dislike"))}
            >
              {busy === "dislike" ? <span className="spinner" /> : <Icon name="slash" />} Not for me
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={busy !== null}
              onClick={() => run("studio", () => onOpenStudio(paper))}
            >
              {busy === "studio" ? <span className="spinner" /> : <Icon name="studio" />} Open in Studio
            </button>
            <button type="button" className="btn" disabled={busy !== null} onClick={() => run("talk", () => onTalk(paper))}>
              {busy === "talk" ? <span className="spinner" /> : null} Talk this through
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
