"use client";

import { useRef, useState } from "react";
import type { PaperFigure } from "@/lib/figures";
import { useResource } from "../api";
import styles from "./Figures.module.css";

interface FiguresProps {
  /** Vault slug, or any slug-shaped key for papers not yet in the vault (then pass arxivId). */
  slug: string;
  arxivId?: string;
}

/** Figure strip from arXiv's HTML rendering; renders nothing when the paper has no HTML version. */
export default function Figures({ slug, arxivId }: FiguresProps) {
  const query = arxivId ? `?arxiv=${encodeURIComponent(arxivId)}` : "";
  const { data } = useResource<PaperFigure[]>(`/api/vault/${encodeURIComponent(slug)}/figures${query}`);
  const [open, setOpen] = useState<PaperFigure | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  if (!data?.length) return null;
  const source = arxivId ? `https://arxiv.org/html/${arxivId}` : (data[0].src.match(/^https:\/\/arxiv\.org\/html\/[^/]+/)?.[0] ?? "https://arxiv.org");

  const show = (f: PaperFigure) => {
    setOpen(f);
    dialogRef.current?.showModal();
  };

  return (
    <section className={styles.figures} aria-label="Figures">
      <p className={styles.head}>
        <span className="label">Figures</span>
        <a href={source} target="_blank" rel="noopener noreferrer">from arXiv HTML</a>
      </p>
      <ul className={styles.strip}>
        {data.map((f) => (
          <li key={f.index}>
            <button type="button" onClick={() => show(f)} aria-label={`Enlarge figure ${f.index + 1}`}>
              <img src={f.src} alt={f.caption} width={f.width} height={f.height} loading="lazy" decoding="async" />
            </button>
            <span className={styles.caption}>{f.caption}</span>
          </li>
        ))}
      </ul>
      <dialog ref={dialogRef} className={styles.lightbox} onClose={() => setOpen(null)} onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}>
        {open && (
          <figure>
            <img src={open.src} alt={open.caption} width={open.width} height={open.height} />
            <figcaption>{open.caption}</figcaption>
            <button type="button" className="btn btn-sm" onClick={() => dialogRef.current?.close()} autoFocus>
              Close
            </button>
          </figure>
        )}
      </dialog>
    </section>
  );
}
