"use client";

import { useId, useState } from "react";
import type { RankedPaperX } from "./exploreTypes";
import { humanizeRetriever } from "./exploreTypes";
import PaperVisual, { safeUrl } from "./PaperVisual";
import type { Aspect } from "./PaperVisual";
import ScoreBreakdown, { PredictedBars, pct } from "./ScoreBreakdown";
import styles from "./Explore.module.css";

interface PaperCardProps {
  paper: RankedPaperX;
  aspect: Aspect;
  onOpen: (paper: RankedPaperX) => void;
  register: (id: string, el: HTMLElement | null) => void;
}

export default function PaperCard({ paper, aspect, onOpen, register }: PaperCardProps) {
  const [hasImage, setHasImage] = useState(Boolean(safeUrl(paper.thumbnailUrl)));
  const tipId = useId();
  const score = pct(paper.matchScore);
  const retrievers = paper.retriever ?? [];

  return (
    <article ref={(el) => register(paper.id, el)} className={styles.card}>
      <button
        type="button"
        className={styles.open}
        onClick={() => onOpen(paper)}
        aria-label={`${paper.title}, ${score}% match. Open details`}
      >
        <PaperVisual paper={paper} aspect={aspect} onFallback={() => setHasImage(false)} />
        {hasImage && <h3 className={`serif ${styles.title}`}>{paper.title}</h3>}
      </button>

      <div className={styles.badges} aria-hidden="true">
        <span className="chip chip-glow mono">{score}% match</span>
        {paper.isExploration && <span className={`chip ${styles.exploreBadge}`}>Explore</span>}
      </div>

      <div className={styles.meta}>
        <div className={styles.tags}>
          {paper.tags.slice(0, 3).map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <div className={styles.why}>
          <button type="button" className={styles.whyBtn} aria-describedby={tipId}>
            Why {score}%?
          </button>
          <div role="tooltip" id={tipId} className={styles.pop}>
            <p className="label">Score breakdown</p>
            <ScoreBreakdown breakdown={paper.breakdown} />
            {retrievers.length > 0 && (
              <>
                <p className="label">Retrieved by</p>
                <div className={styles.retrievers}>
                  {retrievers.map((r) => (
                    <span key={r} className="chip">
                      {humanizeRetriever(r)}
                    </span>
                  ))}
                </div>
              </>
            )}
            {paper.predicted && (
              <>
                <p className="label">Predicted</p>
                <PredictedBars predicted={paper.predicted} />
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
