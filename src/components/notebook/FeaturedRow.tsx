"use client";

import type { Paper } from "@/lib/types";
import { formatDate } from "../format";
import PaperVisual from "../PaperVisual";
import type { CompiledNotebook } from "./derive";
import styles from "./Home.module.css";

const thumb = (arxivId: string): string => `https://cdn-thumbnails.huggingface.co/social-thumbnails/papers/${arxivId}.png`;

/** The cover reuses PaperVisual, so a missing thumbnail falls back to a typographic cover. */
function coverPaper(c: CompiledNotebook): Paper {
  const n = c.cover;
  return {
    id: c.key,
    title: n?.title ?? c.title,
    abstract: "",
    authors: [],
    publishedAt: n?.publishedAt ?? c.updatedAt,
    tags: [],
    upvotes: 0,
    url: "",
    source: n?.source ?? "snapshot",
    arxivId: n?.arxivId,
    thumbnailUrl: n?.arxivId ? thumb(n.arxivId) : undefined,
  };
}

interface FeaturedRowProps {
  items: CompiledNotebook[];
  onOpen: (c: CompiledNotebook) => void;
}

export default function FeaturedRow({ items, onOpen }: FeaturedRowProps) {
  return (
    <section aria-labelledby="featured-heading">
      <div className={styles.sectionHead}>
        <h2 id="featured-heading" className={styles.sectionTitle}>
          Compiled by KODA
        </h2>
        <span className="muted">from the agent&apos;s own sweeps and wiki</span>
      </div>
      <ul className={styles.featured}>
        {items.map((c) => (
          <li key={c.key}>
            <button type="button" className={styles.feature} onClick={() => onOpen(c)}>
              <PaperVisual paper={coverPaper(c)} aspect="wide" className={styles.featureImg} isArtOnly />
              <span className={styles.featureShade} aria-hidden="true" />
              <span className={styles.featureBody}>
                <span className={`chip chip-leaf ${styles.featureKicker}`}>{c.kicker}</span>
                <span className={`serif ${styles.featureTitle}`}>{c.title}</span>
                <span className={`mono ${styles.featureMeta}`}>
                  {formatDate(c.updatedAt)} · {c.slugs.length} sources
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
