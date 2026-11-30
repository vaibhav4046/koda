"use client";

import { useKoda } from "./KodaContext";
import { AgentGlyph } from "./AgentGlyph";
import { formatCost, formatInt } from "./format";
import styles from "./ActivityStrip.module.css";

export default function ActivityStrip() {
  const { events, monitorState, status, setTab } = useKoda();
  const last = events[events.length - 1];
  const run = status?.lastRun;
  const isAlert = last?.kind === "guardrail" || last?.kind === "kill" || last?.kind === "error";

  return (
    <div className={styles.strip} aria-label="Live agent activity">
      <button type="button" className={styles.feed} onClick={() => setTab("agent")} title="Open agent monitor">
        <span className={`dot ${monitorState === "live" ? "dot-live" : ""}`} aria-hidden="true" />
        <span className={styles.state}>{monitorState === "live" ? "live" : monitorState}</span>
        {last ? (
          <span className={`${styles.event} ${isAlert ? styles.alert : ""}`} aria-live="polite">
            <span className={styles.agent}>
              <AgentGlyph agent={last.agent} size={12} />
              {last.agent}
            </span>
            <span className={styles.kind}>{last.kind}</span>
            <span className={styles.msg}>{last.message}</span>
          </span>
        ) : (
          <span className={styles.msg}>Waiting for agent events</span>
        )}
      </button>
      {run && (
        <span className={`mono ${styles.meter}`}>
          <span>{formatInt(run.tokens)} tok</span>
          <span className={styles.sep} />
          <span>{formatCost(run.costUsd)}</span>
          <span className={styles.sep} />
          <span>{run.status}</span>
        </span>
      )}
    </div>
  );
}
