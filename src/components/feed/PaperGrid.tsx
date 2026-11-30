"use client";

import { useMemo } from "react";
import { distribute } from "../exploreLayout";
import type { RankedPaperX } from "../exploreTypes";
import PaperCard from "../PaperCard";
import type { Aspect } from "../PaperVisual";
import styles from "../Explore.module.css";

const ASPECTS: Aspect[] = ["tall", "square", "wide", "square", "tall", "wide"];
const SKELETON_HEIGHTS = [320, 240, 280, 260, 340, 220];

interface PaperGridProps {
  papers: (RankedPaperX & { reason?: string })[];
  cols: number;
  register: (id: string, el: HTMLElement | null) => void;
  onOpen: (paper: RankedPaperX) => void;
  onSeen?: (paper: RankedPaperX) => void;
  reviewedIds?: readonly string[];
}

/** Masonry grid of paper cards (columns balanced by exploreLayout.distribute). */
export default function PaperGrid({ papers, cols, register, onOpen, onSeen, reviewedIds = [] }: PaperGridProps) {
  const indexed = useMemo(() => papers.map((paper, i) => ({ paper, aspect: ASPECTS[i % ASPECTS.length] })), [papers]);
  return (
    <div className={styles.grid}>
      {distribute(indexed, cols).map((col, c) => (
        <div key={c} className={styles.column}>
          {col.map(({ paper, aspect }) => (
            <PaperCard key={paper.id} paper={paper} aspect={aspect} onOpen={onOpen} register={register} onSeen={onSeen} isReviewed={reviewedIds.includes(paper.id)} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton({ cols }: { cols: number }) {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="Loading papers">
      {distribute(SKELETON_HEIGHTS, cols).map((col, c) => (
        <div key={c} className={styles.column}>
          {col.map((h, i) => (
            <div key={i} className="skeleton" style={{ height: h }} />
          ))}
        </div>
      ))}
    </div>
  );
}
