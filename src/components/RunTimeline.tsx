"use client";

import { useState } from "react";
import type { TraceEvent } from "@/lib/types";
import { useKoda } from "./KodaContext";
import { AgentGlyph } from "./AgentGlyph";
import { formatTime, formatInt } from "./format";
import styles from "./Agent.module.css";

const MAX_RUNS = 6;
const ALERT_KINDS = new Set(["guardrail", "kill", "error"]);

function groupByRun(events: TraceEvent[]): { runId: string; events: TraceEvent[] }[] {
  const map = new Map<string, TraceEvent[]>();
  for (const e of events) {
    const list = map.get(e.runId);
    if (list) list.push(e);
    else map.set(e.runId, [e]);
  }
  return [...map.entries()]
    .map(([runId, evs]) => ({ runId, events: [...evs].sort((a, b) => a.seq - b.seq) }))
    .reverse()
    .slice(0, MAX_RUNS);
}

function runOutcome(events: TraceEvent[]): { label: string; tone: string } {
  const last = events[events.length - 1];
  if (events.some((e) => e.kind === "kill")) return { label: "killed", tone: styles.toneDanger };
  if (last?.kind === "run_end") return { label: "completed", tone: styles.toneDone };
  if (last?.kind === "error") return { label: "failed", tone: styles.toneDanger };
  return { label: "running", tone: styles.toneLive };
}

function EventRow({ ev }: { ev: TraceEvent }) {
  const [isOpen, setOpen] = useState(false);
  const isAlert = ALERT_KINDS.has(ev.kind);
  const hasData = ev.data !== undefined && Object.keys(ev.data).length > 0;
  return (
    <li className={`${styles.event} ${isAlert ? styles.eventAlert : ""}`}>
      <span className={`mono ${styles.eventTime}`}>{formatTime(ev.ts)}</span>
      <span className={styles.eventAgent} data-agent={ev.agent}>
        <AgentGlyph agent={ev.agent} />
        {ev.agent}
      </span>
      <span className={`mono ${styles.eventKind}`}>{ev.kind}</span>
      <span className={styles.eventMsg}>
        {ev.message}
        {ev.tokens ? <span className={`mono ${styles.eventTokens}`}> · {formatInt(ev.tokens)} tok</span> : null}
      </span>
      {hasData && (
        <button
          type="button"
          className={styles.eventToggle}
          aria-expanded={isOpen}
          onClick={() => setOpen((o) => !o)}
        >
          {isOpen ? "hide" : "data"}
        </button>
      )}
      {isOpen && hasData && <pre className={styles.eventData}>{JSON.stringify(ev.data, null, 2)}</pre>}
    </li>
  );
}

export default function RunTimeline() {
  const { events, monitorState } = useKoda();
  const runs = groupByRun(events);

  return (
    <section className={`panel ${styles.timeline}`} aria-labelledby="timeline-title">
      <div className={styles.sectionHead}>
        <h2 id="timeline-title" className={styles.sectionTitle}>Live run timeline</h2>
        <span className="mono muted">{events.length} events</span>
      </div>
      {runs.length === 0 && (
        <p className="empty">
          {monitorState === "offline" ? "Monitor feed offline. Retrying." : "No runs yet. Start a watch from Today."}
        </p>
      )}
      {runs.map((r) => {
        const outcome = runOutcome(r.events);
        return (
          <div key={r.runId} className={styles.run}>
            <div className={styles.runHead}>
              <span className="mono">{r.runId.slice(0, 12)}</span>
              <span className={`${styles.runOutcome} ${outcome.tone}`}>{outcome.label}</span>
              <span className="mono muted">{r.events.length} steps</span>
            </div>
            <ol className={styles.events}>
              {r.events.map((ev) => (
                <EventRow key={`${ev.runId}-${ev.seq}`} ev={ev} />
              ))}
            </ol>
          </div>
        );
      })}
    </section>
  );
}
