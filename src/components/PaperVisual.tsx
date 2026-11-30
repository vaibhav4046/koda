"use client";

import { useState } from "react";
import type { Paper } from "@/lib/types";
import styles from "./Explore.module.css";

/** Allow only http(s) or same-origin paths; anything else is treated as absent. */
export function safeUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? url : undefined;
  } catch {
    return undefined;
  }
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export type Aspect = "tall" | "square" | "wide";

const INKS = ["#273f2b", "#1b2f1e", "#000000", "#2f4a34"];

function inkFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return INKS[h % INKS.length];
}

interface PaperVisualProps {
  paper: Paper;
  aspect: Aspect;
  /** Called once when the thumbnail is missing or fails, so the parent can adapt. */
  onFallback?: () => void;
  className?: string;
}

export default function PaperVisual({ paper, aspect, onFallback, className = "" }: PaperVisualProps) {
  const src = safeUrl(paper.thumbnailUrl);
  const [hasFailed, setFailed] = useState(!src);

  if (src && !hasFailed) {
    return (
      <div className={`${styles.visual} ${styles[aspect]} ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- remote thumbnails, unknown hosts */}
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => {
            setFailed(true);
            onFallback?.();
          }}
        />
      </div>
    );
  }

  const ref = paper.arxivId ? `arXiv ${paper.arxivId}` : formatDate(paper.publishedAt);
  return (
    <div
      className={`${styles.visual} ${styles.cover} ${styles[aspect]} ${className}`}
      style={{ backgroundColor: inkFor(paper.id) }}
      aria-hidden="true"
    >
      <span className={`mono ${styles.coverTop}`}>{paper.source}</span>
      <span className={`serif ${styles.coverTitle}`}>{paper.title}</span>
      <span className={`mono ${styles.coverBottom}`}>{ref}</span>
    </div>
  );
}
