"use client";

import { useState } from "react";
import styles from "./Feed.module.css";
import type { StudyCard } from "./useStudyCards";

interface FlipCardProps {
  card: StudyCard;
  /** Fired once, on the first flip: answering counts as positive engagement. */
  onEngage: (card: StudyCard) => void;
}

/** A 3-minute recall card between papers: tap to reveal the answer and its citation. */
export default function FlipCard({ card, onEngage }: FlipCardProps) {
  const [isFlipped, setFlipped] = useState(false);
  const flip = () => {
    if (!isFlipped) onEngage(card);
    setFlipped(true);
  };
  return (
    <article className={`${styles.card} ${styles.quiz}`} aria-label="Quick recall card">
      <button type="button" className={styles.quizFace} onClick={flip} aria-expanded={isFlipped}>
        <span className="chip">3-minute recall · from your vault</span>
        <strong className={`serif ${styles.quizQ}`}>{card.front}</strong>
        {isFlipped ? (
          <span className={styles.quizA}>
            {card.back}
            <span className="mono muted"> [[{card.slug}]]</span>
          </span>
        ) : (
          <span className="mono muted">Tap to reveal the answer</span>
        )}
      </button>
    </article>
  );
}
