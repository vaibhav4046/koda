"use client";

import { useState } from "react";
import type { Surprise } from "@/lib/feed/surprise";
import { spark } from "@/lib/feed/spark";
import type { ShelfPaperX } from "../exploreTypes";
import PaperVisual from "../PaperVisual";
import styles from "./Stories.module.css";

export type StoryEntry = { kind: "paper"; id: string; paper: ShelfPaperX } | Surprise<ShelfPaperX>;

const SOURCE_LABEL: Record<string, string> = {
  huggingface: "Hugging Face", openalex: "OpenAlex", arxiv: "arXiv", snapshot: "Your vault", upload: "Upload",
  keenable: "Web", blog: "Blog", article: "Article", openreview: "OpenReview",
};

interface StoryCardProps {
  entry: StoryEntry;
  isSaved: boolean;
  onLike: (paper: ShelfPaperX) => void;
  onSave: (paper: ShelfPaperX) => void;
}

function PaperFace({ paper, kicker, isSaved, onLike, onSave }: { paper: ShelfPaperX; kicker?: string } & Omit<StoryCardProps, "entry">) {
  return (
    <>
      <PaperVisual paper={paper} aspect="wide" className={styles.storyCover} />
      <div className={styles.storyBody}>
        <p className={styles.storyMeta}>
          {kicker && <span className="chip chip-leaf">{kicker}</span>}
          <span className="chip mono">{SOURCE_LABEL[paper.source] ?? paper.source}</span>
        </p>
        <h2 className={`serif ${styles.storyTitle}`}>{paper.title}</h2>
        <p className={styles.storySpark}>{spark(paper.summary?.join(" ") || paper.abstract)}</p>
        <div className={styles.storyActions} data-no-advance>
          <button type="button" className="btn btn-primary" onClick={() => onLike(paper)}>Like</button>
          <button type="button" className="btn" aria-pressed={isSaved} onClick={() => onSave(paper)}>{isSaved ? "Saved" : "Save"}</button>
        </div>
      </div>
    </>
  );
}

function Recall({ title, line }: { title: string; line: string }) {
  const [isShown, setShown] = useState(false);
  return (
    <div className={styles.storyBody}>
      <p className={styles.storyMeta}><span className="chip chip-leaf">10-second recall</span></p>
      <h2 className={`serif ${styles.storyTitle}`}>You liked “{title}” last week. What was the key idea?</h2>
      {isShown ? (
        <p className={styles.storySpark}>{line}</p>
      ) : (
        <div className={styles.storyActions} data-no-advance>
          <button type="button" className="btn" onClick={() => setShown(true)}>Reveal</button>
        </div>
      )}
    </div>
  );
}

/** One full-screen story: a paper, or an honest surprise (gem, real connection, recall of a past like). */
export default function StoryCard({ entry, isSaved, onLike, onSave }: StoryCardProps) {
  if (entry.kind === "recall") return <Recall title={entry.item.title} line={entry.item.spark} />;
  if (entry.kind === "connection") {
    const head = `This new paper links two notes in your vault: [[${entry.a.title}]] ↔ [[${entry.b.title}]]`;
    return (
      <>
        <p className={`${styles.storyBridge} serif`}>{head}</p>
        <p className={`mono ${styles.storyVia}`}>shared tags: {entry.via[0]}{entry.via[1] !== entry.via[0] ? ` · ${entry.via[1]}` : ""}</p>
        <PaperFace paper={entry.paper} kicker="Connection" isSaved={isSaved} onLike={onLike} onSave={onSave} />
      </>
    );
  }
  return <PaperFace paper={entry.paper} kicker={entry.kind === "gem" ? "Underrated gem" : undefined} isSaved={isSaved} onLike={onLike} onSave={onSave} />;
}
