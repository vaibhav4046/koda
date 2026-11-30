"use client";

import { useState } from "react";
import type { Shelf, ShelfPaperX } from "../exploreTypes";
import { formatDate, safeUrl } from "../PaperVisual";
import { readBadge, spark } from "@/lib/feed/spark";
import { pct } from "../ScoreBreakdown";
import { SHELF_LABEL, keyNumber, learnBullets } from "./feedOrder";
import styles from "./Feed.module.css";

export type FeedAction = "like" | "save" | "dislike" | "open";

interface FeedCardProps {
  paper: ShelfPaperX & { slot: Shelf };
  isSaved: boolean;
  isActive: boolean;
  register: (id: string, el: HTMLElement | null) => void;
  onAction: (paper: ShelfPaperX, action: FeedAction) => void;
}

function Cover({ paper }: { paper: ShelfPaperX }) {
  const src = safeUrl(paper.thumbnailUrl);
  const [hasFailed, setFailed] = useState(!src);
  if (src && !hasFailed) {
    // eslint-disable-next-line @next/next/no-img-element -- remote thumbnails, unknown hosts
    return <img className={styles.thumb} src={src} alt="" decoding="async" onError={() => setFailed(true)} />;
  }
  const key = keyNumber(paper.abstract, paper.citedBy);
  return (
    <div className={styles.typeCover} aria-hidden="true">
      <span className="mono">{paper.arxivId ? `arXiv ${paper.arxivId}` : formatDate(paper.publishedAt)}</span>
      {key ? (
        <span className={styles.keyNumber}>
          <strong className="display">{key.value}</strong>
          <span className="mono">{key.label}</span>
        </span>
      ) : (
        <strong className={`serif ${styles.coverWord}`}>{paper.tags[0] ?? paper.source}</strong>
      )}
    </div>
  );
}

export default function FeedCard({ paper, isSaved, isActive, register, onAction }: FeedCardProps) {
  const bullets = learnBullets(paper.abstract, paper.summary);
  const titleId = `feed-${paper.id.replace(/[^a-zA-Z0-9]/g, "-")}`;
  return (
    <article ref={(el) => register(paper.id, el)} className={styles.card} aria-labelledby={titleId} data-shelf={paper.slot} data-active={isActive || undefined}>
      <div className={styles.visual}>
        <Cover paper={paper} />
        <span className={`chip ${styles.badge}`} data-shelf={paper.slot}>{SHELF_LABEL[paper.slot]}</span>
      </div>
      <div className={styles.body}>
        <h2 id={titleId} className={`serif ${styles.title}`}>{paper.title}</h2>
        <p className={styles.spark}>{spark(paper.summary?.join(" ") || paper.abstract)}</p>
        <p className={styles.chips}>
          {paper.matchScore > 0 && <span className="chip chip-leaf mono">{pct(paper.matchScore)}% match</span>}
          <span className="chip mono">{readBadge(paper.abstract)}</span>
        </p>
        {paper.reason && <p className={`mono ${styles.why}`}>Why you: {paper.reason}</p>}
        {bullets.length > 0 && (
          <>
            <p className="label">What you learn</p>
            <ul className={styles.bullets}>
              {bullets.map((b) => <li key={b}>{b}</li>)}
            </ul>
          </>
        )}
        <div className={styles.actions}>
          <button type="button" className="btn btn-primary" onClick={() => onAction(paper, "like")} aria-keyshortcuts="l">Like</button>
          <button type="button" className="btn" onClick={() => onAction(paper, "save")} aria-pressed={isSaved}>{isSaved ? "Saved" : "Save for later"}</button>
          <button type="button" className="btn" onClick={() => onAction(paper, "dislike")}>Not for me</button>
          <button type="button" className="btn" onClick={() => onAction(paper, "open")}>Open</button>
        </div>
      </div>
    </article>
  );
}
