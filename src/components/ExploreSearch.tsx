"use client";

import { useEffect, useState } from "react";
import type { SearchResponse } from "@/lib/search";
import type { RankedPaperX } from "./exploreTypes";
import PaperGrid from "./feed/PaperGrid";
import styles from "./Explore.module.css";

const DEBOUNCE_MS = 350;
const MIN_CHARS = 2;

interface ExploreSearchProps {
  cols: number;
  register: (id: string, el: HTMLElement | null) => void;
  onOpen: (paper: RankedPaperX) => void;
}

/** Live search across papers, blogs, articles and the vault. Vault hits render first; every card's reason line is its source badge. */
export default function ExploreSearch({ cols, register, onOpen }: ExploreSearchProps) {
  const [q, setQ] = useState("");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(false);
  const query = q.trim();

  useEffect(() => {
    if (query.length < MIN_CHARS) {
      setData(null);
      setError(null);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: ctrl.signal });
        const body = (await res.json()) as SearchResponse | { error: string };
        if ("error" in body) throw new Error(body.error);
        setData(body);
        setError(null);
      } catch (err) {
        if (!ctrl.signal.aborted) setError(err instanceof Error ? err.message : "search failed");
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
      setLoading(false);
    };
  }, [query]);

  return (
    <section aria-label="Live search">
      <input
        className="input"
        type="search"
        value={q}
        maxLength={120}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search papers, blogs, articles…"
        aria-label="Search papers, blogs, articles"
      />
      {isLoading && <p className="mono muted" aria-live="polite">Searching…</p>}
      {error && <p className="error-line">Search failed: {error}</p>}
      {data && query.length >= MIN_CHARS && (
        <>
          <ul className={styles.sources} aria-label="Search sources">
            {Object.entries(data.sources).map(([name, s]) => (
              <li key={name} className={s.status === "failed" || s.status === "timeout" ? styles.sourceFailed : undefined}>
                <span className={s.status === "ok" ? "dot dot-live" : "dot"} aria-hidden="true" />
                <span>{name}</span>
                <span className="mono">{s.status === "ok" ? `${s.count} · ${s.ms} ms` : s.status}</span>
              </li>
            ))}
          </ul>
          {data.vault.length > 0 && (
            <>
              <h2 className="label">In your vault</h2>
              <PaperGrid papers={data.vault} cols={cols} register={register} onOpen={onOpen} />
            </>
          )}
          <h2 className="label">Live results</h2>
          {data.results.length === 0 ? <p className="empty">No live results for “{query}”.</p> : <PaperGrid papers={data.results} cols={cols} register={register} onOpen={onOpen} />}
        </>
      )}
    </section>
  );
}
