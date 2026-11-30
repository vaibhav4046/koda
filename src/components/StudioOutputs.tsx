"use client";

import { useState } from "react";
import type { StudioResult } from "@/lib/types";
import { errorMessage, postJson } from "./api";
import CitationChip from "./CitationChip";
import Icon from "./Icon";
import type { IconName } from "./Icon";
import Markdown from "./Markdown";
import PodcastPlayer from "./PodcastPlayer";
import styles from "./Studio.module.css";

type Kind = StudioResult["kind"];

const KINDS: { kind: Kind; label: string; icon: IconName }[] = [
  { kind: "report", label: "Report", icon: "doc" },
  { kind: "brief", label: "Brief", icon: "list" },
  { kind: "podcast", label: "Podcast", icon: "wave" },
];

export default function StudioOutputs({ slugs }: { slugs: string[] }) {
  const [pending, setPending] = useState<Kind | null>(null);
  const [result, setResult] = useState<StudioResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = async (kind: Kind) => {
    setPending(kind);
    setError(null);
    try {
      setResult(await postJson<StudioResult>("/api/studio", { kind, slugs: slugs.length ? slugs : undefined }));
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setPending(null);
    }
  };

  return (
    <aside className={`panel ${styles.outputs}`} aria-label="Studio outputs">
      <span className="label">Generate</span>
      <div className={styles.kindRow}>
        {KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            className={`btn ${styles.kindBtn}`}
            onClick={() => void generate(k.kind)}
            disabled={pending !== null}
            aria-busy={pending === k.kind}
          >
            {pending === k.kind ? <span className="spinner" aria-hidden="true" /> : <Icon name={k.icon} size={15} />}
            {k.label}
          </button>
        ))}
      </div>
      <p className={styles.sourcesHint}>
        {slugs.length ? `From ${slugs.length} selected notes.` : "From the whole vault."}
      </p>
      {error && (
        <div className={styles.turnError}>
          <span className="error-line">{error}</span>
        </div>
      )}
      {!result && !error && pending === null && <div className="empty">Nothing generated yet.</div>}
      {result && <StudioResultView result={result} />}
    </aside>
  );
}

/** One generated output: podcast player or cited markdown, plus its citation list. */
export function StudioResultView({ result, slugs }: { result: StudioResult; slugs?: string[] }) {
  return (
    <div className={styles.result} aria-live="polite">
      <div className={styles.resultHead}>
        <span className="chip chip-glow">{result.kind}</span>
        <span className="mono muted">{result.provider}</span>
      </div>
      <h3 className={`serif ${styles.resultTitle}`}>{result.title}</h3>
      {result.kind === "podcast" && result.script?.length ? (
        <PodcastPlayer key={result.title} script={result.script} slugs={slugs} title={result.title} />
      ) : (
        <Markdown
          text={result.markdown}
          renderCitation={(id, key) => {
            const idx = result.citations.findIndex((c) => c.id === id || `${c.slug}#${c.id}` === id);
            const c = result.citations[idx];
            return c ? <CitationChip key={key} citation={c} index={idx + 1} /> : `[${id}]`;
          }}
        />
      )}
      {result.citations.length > 0 && (
        <ol className={styles.citeList}>
          {result.citations.map((c, i) => (
            <li key={c.id + i}>
              <CitationChip citation={c} index={i + 1} />
              <span>{c.title}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
