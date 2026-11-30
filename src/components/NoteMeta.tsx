"use client";

import { useState } from "react";
import type { CitationExport } from "@/lib/citation";
import type { NoteCard, VaultNote } from "@/lib/types";
import { useResource } from "./api";
import { formatDate, slugifyTarget } from "./libraryUtils";
import styles from "./Library.module.css";

type SelectFn = (slug: string) => void;

/** Bi-temporal validity window plus supersession chips. */
export function Validity({ note, notes, onSelect }: { note: VaultNote; notes: NoteCard[]; onSelect: SelectFn }) {
  const successor = notes.find((n) => n.supersedes && slugifyTarget(n.supersedes) === note.slug);
  const isSuperseded = note.validUntil !== null || successor !== undefined;
  return (
    <div className={styles.validity}>
      <span className="mono">
        valid {formatDate(note.validFrom) || note.validFrom} → {note.validUntil ? formatDate(note.validUntil) || note.validUntil : "current"}
      </span>
      {isSuperseded && (
        <button
          type="button"
          className={`chip ${styles.supersededChip}`}
          disabled={!successor}
          onClick={() => successor && onSelect(successor.slug)}
        >
          Superseded{successor ? ` by [[${successor.title}]]` : ""}
        </button>
      )}
      {note.supersedes && (
        <button type="button" className="chip chip-glow" onClick={() => onSelect(slugifyTarget(note.supersedes ?? ""))}>
          Supersedes [[{note.supersedes}]]
        </button>
      )}
    </div>
  );
}

/** Compact frontmatter readout in mono. */
export function Frontmatter({ note }: { note: VaultNote }) {
  const rows = ([
    ["status", note.status],
    ["source", note.source],
    ["arxiv", note.arxivId],
    ["doi", note.doi],
    ["novelty", note.noveltyDelta.toFixed(2)],
  ] satisfies [string, string | undefined][]).filter((r): r is [string, string] => Boolean(r[1]));
  return (
    <dl className={`mono ${styles.frontmatter}`} aria-label="Frontmatter">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}:</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const SOURCE_LABEL: Record<CitationExport["source"], string> = {
  "doi.org": "verified via doi.org",
  "arxiv-metadata": "from arXiv metadata",
};

/** Copy BibTeX / APA; only rendered for notes with a DOI or arXiv id. */
export function CiteButtons({ slug }: { slug: string }) {
  const { data, error, isLoading } = useResource<CitationExport>(`/api/vault/${encodeURIComponent(slug)}/cite`);
  const [copied, setCopied] = useState<"bibtex" | "apa" | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  const copy = async (kind: "bibtex" | "apa") => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data[kind]);
      setCopied(kind);
      setCopyError(null);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopyError("Clipboard blocked by the browser");
    }
  };

  return (
    <div className={styles.cite}>
      <button type="button" className="btn btn-sm" disabled={!data} onClick={() => void copy("bibtex")}>
        {copied === "bibtex" ? "Copied" : "Copy BibTeX"}
      </button>
      <button type="button" className="btn btn-sm" disabled={!data} onClick={() => void copy("apa")}>
        {copied === "apa" ? "Copied" : "Copy APA"}
      </button>
      {isLoading && <span className="spinner" aria-label="Loading citation" />}
      {data && <span className={`mono ${styles.citeSource}`}>✓ {SOURCE_LABEL[data.source]}</span>}
      {error && !data && <span className="error-line">Citation unavailable: {error}</span>}
      {copyError && <span className="error-line">{copyError}</span>}
    </div>
  );
}
