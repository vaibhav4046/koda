"use client";

import { useState, type ReactNode } from "react";
import type { LintFindings } from "@/lib/wiki/lint";
import type { LogEntry } from "@/lib/wiki/store";
import { errorMessage, postJson, useResource } from "./api";
import Markdown from "./Markdown";
import styles from "./WikiPanel.module.css";

export interface WikiConceptSummary { slug: string; title: string; sources: string[]; contradictions: number; updated: string }
export interface WikiResponse { index: string; log: LogEntry[]; concepts: WikiConceptSummary[]; lint: LintFindings | null }

type Tab = "index" | "concepts" | "log" | "lint";
const TABS: { id: Tab; label: string }[] = [
  { id: "index", label: "Index" },
  { id: "concepts", label: "Concepts" },
  { id: "log", label: "Log" },
  { id: "lint", label: "Lint" },
];

type Props = {
  /** Called with a page slug when any [[link]] or concept is clicked (concept, answer, or paper slug). */
  onOpen: (slug: string) => void;
};

function Link({ slug, onOpen }: { slug: string; onOpen: (slug: string) => void }) {
  return (
    <button type="button" className={styles.link} onClick={() => onOpen(slug)}>
      {slug}
    </button>
  );
}

function ConceptList({ concepts, onOpen }: { concepts: WikiConceptSummary[]; onOpen: (slug: string) => void }) {
  if (!concepts.length) return <p className={styles.empty}>No concept pages yet. Run <code>npm run wiki:compile</code> or a watch run.</p>;
  return (
    <ul className={styles.concepts}>
      {concepts.map((c) => (
        <li key={c.slug}>
          <button type="button" className={styles.concept} onClick={() => onOpen(c.slug)}>
            <span className={styles.conceptTitle}>{c.title}</span>
            <span className={styles.meta}>
              {c.sources.length} source{c.sources.length === 1 ? "" : "s"}
              {c.contradictions > 0 && <span className={styles.tension}>{c.contradictions} tension{c.contradictions === 1 ? "" : "s"}</span>}
              <span>{c.updated}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function LogList({ log, onOpen }: { log: LogEntry[]; onOpen: (slug: string) => void }) {
  if (!log.length) return <p className={styles.empty}>The log is empty.</p>;
  return (
    <ol className={styles.log}>
      {[...log].reverse().map((e, i) => (
        <li key={`${e.date}-${e.op}-${e.title}-${i}`}>
          <div className={styles.logHead}>
            <span className={styles.op} data-op={e.op}>{e.op}</span>
            <span className={styles.logTitle}>{e.title}</span>
            <time className={styles.meta}>{e.date}</time>
          </div>
          {e.lines.length > 0 && <Markdown text={e.lines.map((l) => `- ${l}`).join("\n")} onWikilink={onOpen} />}
        </li>
      ))}
    </ol>
  );
}

function LintView({ lint, onOpen, onRun, isRunning, error }: { lint: LintFindings | null; onOpen: (slug: string) => void; onRun: () => void; isRunning: boolean; error: string | null }) {
  const rows: { label: string; items: { key: string; node: ReactNode }[] }[] = lint ? [
    { label: "Orphans", items: lint.orphans.map((s) => ({ key: s, node: <Link slug={s} onOpen={onOpen} /> })) },
    { label: "Broken links", items: lint.brokenLinks.map((b) => ({ key: `${b.page}>${b.target}`, node: <><Link slug={b.page} onOpen={onOpen} /> → <code>[[{b.target}]]</code></> })) },
    { label: "Tensions", items: lint.contradictions.map((c) => ({ key: c.concept, node: <><Link slug={c.concept} onOpen={onOpen} /> · {c.count}</> })) },
    { label: "Stale claims", items: lint.staleClaims.map((s) => ({ key: `${s.concept}>${s.source}`, node: <><Link slug={s.concept} onOpen={onOpen} /> cites <Link slug={s.source} onOpen={onOpen} /> (expired {s.validUntil})</> })) },
    { label: "Missing concept pages", items: lint.missingConceptPages.map((m) => ({ key: m.concept, node: <><code>{m.concept}</code> · {m.mentionedBy.length} papers</> })) },
  ] : [];
  return (
    <div className={styles.lint}>
      <div className={styles.lintBar}>
        <span className={styles.meta}>{lint ? `Checked ${new Date(lint.checkedAt).toLocaleString()}` : "Never linted"}</span>
        <button type="button" className={styles.run} onClick={onRun} disabled={isRunning}>{isRunning ? "Linting…" : "Run lint"}</button>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <p className={styles.note}>Lint only reports. It never deletes; deletions go to the approval queue.</p>
      {rows.map((r) => (
        <section key={r.label} className={styles.lintGroup}>
          <h4>{r.label} <span className={styles.count}>{r.items.length}</span></h4>
          {r.items.length ? <ul>{r.items.map((it) => <li key={it.key}>{it.node}</li>)}</ul> : <p className={styles.empty}>None.</p>}
        </section>
      ))}
    </div>
  );
}

/** The compiled wiki: index catalog, concept pages, append-only log and lint findings. */
export default function WikiPanel({ onOpen }: Props) {
  const [tab, setTab] = useState<Tab>("index");
  const [isLinting, setLinting] = useState(false);
  const [lintError, setLintError] = useState<string | null>(null);
  const res = useResource<WikiResponse>("/api/wiki");
  const data = res.data;

  const runLint = async () => {
    setLinting(true);
    setLintError(null);
    try {
      const lint = await postJson<LintFindings>("/api/wiki/lint", {});
      if (data) res.setData({ ...data, lint });
      res.reload();
    } catch (e: unknown) {
      setLintError(errorMessage(e));
    } finally {
      setLinting(false);
    }
  };

  return (
    <section className={styles.panel} aria-label="Compiled wiki">
      <div className={styles.tabs} role="tablist" aria-label="Wiki views">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" id={`wiki-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="wiki-tabpanel"
            className={styles.tab} onClick={() => setTab(t.id)}>
            {t.label}
            {t.id === "concepts" && data && <span className={styles.count}>{data.concepts.length}</span>}
          </button>
        ))}
      </div>
      <div id="wiki-tabpanel" role="tabpanel" aria-labelledby={`wiki-tab-${tab}`} className={styles.body}>
        {res.isLoading && !data && <div className={styles.skeleton} />}
        {res.error && !data && <p className={styles.error} role="alert">{res.error}</p>}
        {data && tab === "index" && (data.index ? <Markdown text={data.index} onWikilink={onOpen} /> : <p className={styles.empty}>No index yet.</p>)}
        {data && tab === "concepts" && <ConceptList concepts={data.concepts} onOpen={onOpen} />}
        {data && tab === "log" && <LogList log={data.log} onOpen={onOpen} />}
        {data && tab === "lint" && <LintView lint={data.lint} onOpen={onOpen} onRun={runLint} isRunning={isLinting} error={lintError} />}
      </div>
    </section>
  );
}
