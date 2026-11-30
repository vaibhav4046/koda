"use client";

import { useEffect, useState } from "react";
import type { RefObject } from "react";
import type { FullTextResponse } from "@/app/api/vault/[slug]/fulltext/route";
import { useResource } from "../api";
import Icon from "../Icon";
import Markdown from "../Markdown";
import Figures from "./Figures";
import libStyles from "../Library.module.css";
import styles from "./Reader.module.css";

const SOURCE_LABEL: Record<FullTextResponse["source"], string> = {
  cache: "cached in vault/raw",
  huggingface: "Hugging Face paper page",
  "arxiv-abstract": "arXiv abstract (full text unavailable)",
};

/** Full paper text from /api/vault/[slug]/fulltext, with a reading-progress bar bound to the panel's scroll. */
export default function FullText({ slug, scrollRef }: { slug: string; scrollRef: RefObject<HTMLDivElement | null> }) {
  const { data, error, isLoading, reload } = useResource<FullTextResponse>(`/api/vault/${encodeURIComponent(slug)}/fulltext`);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? el.scrollTop / max : 0);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [scrollRef, data]);

  if (isLoading && !data)
    return (
      <div className={libStyles.panelSkeleton} aria-busy="true" aria-label="Fetching the paper">
        <div className="skeleton" style={{ height: 14, width: "40%" }} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton" style={{ height: 64 }} />
        ))}
      </div>
    );
  if (error && !data)
    return (
      <div className="empty">
        <p className="error-line">Could not load the full text: {error}</p>
        <button type="button" className="btn btn-sm" onClick={reload} style={{ marginTop: 12 }}>
          <Icon name="refresh" size={14} /> Retry
        </button>
      </div>
    );
  if (!data) return null;

  return (
    <article className={styles.reader} aria-label="Full paper">
      <div className={styles.progress} role="progressbar" aria-label="Reading progress" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <p className={styles.readerMeta}>
        <span className="label">Source</span> {SOURCE_LABEL[data.source]}
        {data.riskScore > 0 && <span className="chip chip-danger">sanitized, risk {data.riskScore}</span>}
        {data.arxivUrl && (
          <a className="btn btn-sm" href={data.arxivUrl} target="_blank" rel="noopener noreferrer">
            <Icon name="external" size={14} /> Open on arXiv
          </a>
        )}
      </p>
      <Figures slug={slug} />
      <Markdown text={data.markdown} />
    </article>
  );
}
