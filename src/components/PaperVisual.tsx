"use client";

import { useState } from "react";
import type { Paper } from "@/lib/types";
import type { CoverInput, Variant } from "@/lib/covers";
import CoverArt from "./covers/CoverArt";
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

/** Underrated picks get the paper-white "gem" cover; exploration picks get the inverted neon one. */
function variantOf(paper: Paper): Variant {
  const shelf = "shelf" in paper ? paper.shelf : "slot" in paper ? paper.slot : undefined;
  if (shelf === "underrated" || paper.tags.includes("underrated")) return "gem";
  if ("isExploration" in paper && paper.isExploration === true) return "inverted";
  return "default";
}

export function coverInput(paper: Paper): CoverInput {
  const summary = "summary" in paper && Array.isArray(paper.summary) ? paper.summary.filter((s): s is string => typeof s === "string").join(" ") : undefined;
  return {
    id: paper.id,
    title: paper.title,
    abstract: paper.abstract,
    summary,
    tags: paper.tags,
    source: paper.source,
    publishedAt: paper.publishedAt,
    variant: variantOf(paper),
  };
}

interface PaperVisualProps {
  paper: Paper;
  aspect: Aspect;
  /** Called once when the thumbnail is missing or fails, so the parent can adapt. */
  onFallback?: () => void;
  className?: string;
  /** Motif only, no cover type: for callers that overlay their own title (e.g. notebook featured cards). */
  isArtOnly?: boolean;
}

/** Generative cover art is the face; a real HF figure, when one loads, peeks in as a small inset. */
export default function PaperVisual({ paper, aspect, onFallback, className = "", isArtOnly = false }: PaperVisualProps) {
  const src = safeUrl(paper.thumbnailUrl);
  const [hasFailed, setFailed] = useState(!src);

  const figure =
    src && !hasFailed ? (
      // eslint-disable-next-line @next/next/no-img-element -- remote thumbnails, unknown hosts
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
    ) : undefined;

  return <CoverArt input={coverInput(paper)} className={`${styles.visual} ${styles[aspect]} ${className}`} figure={figure} isArtOnly={isArtOnly} />;
}
