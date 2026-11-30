"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Citation } from "@/lib/types";
import styles from "./CitationChip.module.css";

interface CitationChipProps {
  citation: Citation;
  /** Display number; defaults to the numeric suffix of citation.id. */
  index?: number;
}

function labelFor(citation: Citation, index?: number): string {
  if (index !== undefined) return String(index);
  const m = /(\d+)$/.exec(citation.id);
  return m ? m[1] : citation.id;
}

/** Inline [n] chip; click toggles a popover with the cited title and snippet. */
export default function CitationChip({ citation, index }: CitationChipProps) {
  const [isOpen, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const popId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <span ref={wrapRef} className={styles.wrap}>
      <button
        type="button"
        className={styles.chip}
        aria-expanded={isOpen}
        aria-controls={popId}
        aria-label={`Citation ${labelFor(citation, index)}: ${citation.title}`}
        onClick={() => setOpen((o) => !o)}
      >
        {labelFor(citation, index)}
      </button>
      {isOpen && (
        <span id={popId} role="note" className={styles.pop}>
          <span className={styles.title}>{citation.title}</span>
          <span className={styles.slug}>
            {citation.slug}#{labelFor(citation, index)}
          </span>
          <span className={styles.snippet}>{citation.snippet}</span>
        </span>
      )}
    </span>
  );
}
