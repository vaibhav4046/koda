"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { NoteCard, SystemStatus } from "@/lib/types";
import { errorMessage, getJson, postJson } from "../api";
import type { RunResponse } from "../api";
import Icon from "../Icon";
import { useKoda } from "../KodaContext";
import AddSources from "./AddSources";
import type { AddMode } from "./AddSources";
import styles from "./Workspace.module.css";

const POLL_MS = 2000;
const MAX_POLLS = 90;
const STATUS_TIMEOUT_MS = 10_000;
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** Starts a topic sweep and resolves with the slugs it filed once /api/status shows that run finished. */
async function sweep(topic: string): Promise<{ filed: string[]; status: string }> {
  const { runId } = await postJson<RunResponse>("/api/agent/run", { topic });
  for (let i = 0; i < MAX_POLLS; i++) {
    await wait(POLL_MS);
    // A status call that hangs (busy dev server, throttled tab) must not stall the loop.
    const status = await getJson<SystemStatus>("/api/status", AbortSignal.timeout(STATUS_TIMEOUT_MS)).catch(() => null);
    const run = status?.lastRun;
    if (run?.runId === runId && run.status !== "running") return { filed: run.filed, status: run.status };
  }
  throw new Error("the sweep is still running; its papers will show in the vault when it finishes");
}

interface SourcesPaneProps {
  sources: NoteCard[];
  candidates: NoteCard[];
  selected: Set<string>;
  onToggle: (slug: string) => void;
  onAdd: (slugs: string[]) => Promise<void>;
  onRemove: (slug: string) => void;
  onWatch: (topic: string) => void;
}

export default function SourcesPane({ sources, candidates, selected, onToggle, onAdd, onRemove, onWatch }: SourcesPaneProps) {
  const { toast } = useKoda();
  const [adding, setAdding] = useState<AddMode | null>(null);
  const [topic, setTopic] = useState("");
  const [keepWatching, setKeepWatching] = useState("once");
  const [isSweeping, setSweeping] = useState(false);

  const find = async (e: FormEvent) => {
    e.preventDefault();
    const t = topic.trim();
    if (!t) return;
    setSweeping(true);
    try {
      if (keepWatching === "daily") onWatch(t);
      const run = await sweep(t);
      if (run.filed.length) await onAdd(run.filed);
      toast(run.filed.length ? `Sweep filed ${run.filed.length} paper${run.filed.length === 1 ? "" : "s"} into this notebook.` : `Sweep ${run.status}: nothing new passed the novelty and safety gates.`);
      setTopic("");
    } catch (err: unknown) {
      toast(`Find papers failed: ${errorMessage(err)}`, "danger");
    } finally {
      setSweeping(false);
    }
  };

  return (
    <section className={`${styles.pane} ${styles.sources}`} aria-labelledby="nb-sources">
      <header className={styles.paneHead}>
        <h2 id="nb-sources" className={styles.paneTitle}>Sources</h2>
        <span className="mono muted">{selected.size}/{sources.length}</span>
      </header>
      <div className={styles.sourceActions}>
        <button type="button" className="btn btn-sm" onClick={() => setAdding("library")}>
          <Icon name="plus" size={14} /> Add sources
        </button>
        <button type="button" className="btn btn-sm" onClick={() => setAdding("note")}>
          <Icon name="doc" size={14} /> Create note
        </button>
      </div>
      {adding && <AddSources mode={adding} onMode={setAdding} candidates={candidates} onAdd={onAdd} onClose={() => setAdding(null)} />}

      <form className={styles.finder} onSubmit={(e) => void find(e)}>
        <label className={styles.finderInput}>
          <Icon name="search" size={15} />
          <span className="sr-only">Topic to sweep for papers</span>
          <input placeholder="Find papers on a topic" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={isSweeping} />
        </label>
        <div className={styles.finderRow}>
          <select className={styles.select} value={keepWatching} onChange={(e) => setKeepWatching(e.target.value)} aria-label="Sweep mode" disabled={isSweeping}>
            <option value="once">Sweep once</option>
            <option value="daily">Sweep + keep watching</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm" disabled={!topic.trim() || isSweeping} aria-label="Run sweep">
            {isSweeping ? <span className="spinner" aria-hidden="true" /> : <Icon name="send" size={14} />}
          </button>
        </div>
        {isSweeping && <p className={styles.hint}>Scout, sentry, curator and scribe are working. Watch it live in Agent.</p>}
      </form>

      {sources.length === 0 ? (
        <div className={styles.emptySources}>
          <Icon name="doc" size={22} />
          <p>Saved sources will appear here</p>
          <span className="muted">Add from your library, import an arXiv paper, or let a sweep find some.</span>
        </div>
      ) : (
        <ul className={styles.sourceList}>
          {sources.map((n) => (
            <li key={n.slug} className={styles.sourceRow}>
              <label className={styles.source}>
                <input type="checkbox" checked={selected.has(n.slug)} onChange={() => onToggle(n.slug)} aria-label={`Use ${n.title}`} />
                <span className={styles.sourceText}>
                  <span className={styles.sourceName}>{n.title}</span>
                  <span className={styles.sourceMeta}>{n.tags.slice(0, 2).join(" · ") || n.source}</span>
                </span>
              </label>
              <button type="button" className={styles.remove} onClick={() => onRemove(n.slug)} aria-label={`Remove ${n.title} from notebook`}>
                <Icon name="x" size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
