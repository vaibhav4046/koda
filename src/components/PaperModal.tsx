"use client";

import { useEffect, useRef, useState } from "react";
import type { RankedPaper } from "@/lib/types";
import Icon from "./Icon";
import PaperVisual, { formatDate, safeUrl } from "./PaperVisual";
import ScoreBreakdown, { pct } from "./ScoreBreakdown";
import styles from "./Explore.module.css";

type Busy = "like" | "dislike" | "studio" | null;

interface PaperModalProps {
  paper: RankedPaper;
  onClose: () => void;
  onFeedback: (paper: RankedPaper, action: "like" | "dislike") => Promise<string | undefined>;
  onOpenStudio: (paper: RankedPaper) => Promise<void>;
}

const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

export default function PaperModal({ paper, onClose, onFeedback, onOpenStudio }: PaperModalProps) {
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
  const score = pct(paper.matchScore);
  const authors =
    paper.authors.length > 6 ? `${paper.authors.slice(0, 6).join(", ")} et al.` : paper.authors.join(", ");

  return (
    <div className={styles.overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        className={styles.dialog}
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
            <span className="chip chip-glow mono">{score}% match</span>
            {paper.isExploration && <span className={`chip ${styles.exploreBadge}`}>Explore</span>}
            {paper.tags.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>
          <p className={styles.abstract}>{paper.abstract || "No abstract available."}</p>
          <div className={styles.dialogScore}>
            <p className="label">Why {score}%</p>
            <ScoreBreakdown breakdown={paper.breakdown} />
          </div>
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
          </div>
        </div>
      </div>
    </div>
  );
}
