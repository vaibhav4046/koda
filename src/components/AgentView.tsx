"use client";

import type { ReactNode } from "react";
import { useKoda } from "./KodaContext";
import { AgentGlyph } from "./AgentGlyph";
import Icon from "./Icon";
import RunTimeline from "./RunTimeline";
import ApprovalsPanel from "./ApprovalsPanel";
import AuditTrail from "./AuditTrail";
import TrapPack from "./TrapPack";
import HarnessPanel from "./HarnessPanel";
import ProofCapsule from "./ProofCapsule";
import RunWatchButton from "./RunWatchButton";
import ConnectPanel from "./connect/ConnectPanel";
import { formatCost, formatInt } from "./format";
import styles from "./Agent.module.css";

function Counter({ label, value, tone }: { label: string; value: ReactNode; tone?: "danger" }) {
  return (
    <div className={`${styles.counter} ${tone === "danger" ? styles.counterDanger : ""}`}>
      <span className="label">{label}</span>
      <span className={`mono ${styles.counterValue}`}>{value}</span>
    </div>
  );
}

function CurrentStep() {
  const { events, status } = useKoda();
  const last = events[events.length - 1];
  const isRunning = status?.lastRun?.status === "running" || (last !== undefined && last.kind !== "run_end" && last.kind !== "kill");
  return (
    <div className={styles.current} aria-live="polite">
      <span className="label">Current step</span>
      {last ? (
        <div className={styles.currentLine}>
          {isRunning ? <span className="spinner" /> : <Icon name="check" size={14} />}
          <span className={styles.currentAgent}>
            <AgentGlyph agent={last.agent} />
            {last.agent}
          </span>
          <span className={styles.currentMsg}>{last.message}</span>
        </div>
      ) : (
        <div className={styles.currentLine}>
          <span className="muted">Idle</span>
        </div>
      )}
    </div>
  );
}

function KillPanel() {
  const { killed, isKillPending, setKill, status } = useKoda();
  return (
    <section className={`${styles.killPanel} ${killed ? styles.killPanelOn : ""}`} aria-labelledby="kill-title">
      <div>
        <h2 id="kill-title" className={styles.killTitle}>
          <Icon name={killed ? "lock" : "power"} size={16} />
          {killed ? "Halted" : "Armed"}
        </h2>
        {killed && status?.killReason && <p className={styles.killReason}>{status.killReason}</p>}
      </div>
      <button
        type="button"
        className={`btn ${killed ? "" : styles.killBtn}`}
        onClick={() => void setKill(!killed)}
        disabled={isKillPending}
      >
        {isKillPending && <span className="spinner" />}
        {killed ? "Resume" : "Engage kill switch"}
      </button>
    </section>
  );
}

export default function AgentView() {
  const { status, monitorState } = useKoda();
  const run = status?.lastRun;

  return (
    <div className={styles.view}>
      <div className={styles.chapterHead}>
        <h1 className="display display-section">Agent</h1>
        <RunWatchButton />
        {run && run.status !== "running" && (
          <ul className="proof-row" aria-label="Last run">
            <ProofCapsule value={String(run.filed.length)} label="Papers filed" isLead />
            <ProofCapsule value={String(run.blocked)} label="Actions blocked" />
          </ul>
        )}
      </div>
      <header className={styles.header}>
        <CurrentStep />
        <KillPanel />
      </header>

      <div className={styles.counters} aria-label="Last run counters">
        <Counter label="LLM calls" value={formatInt(run?.llmCalls)} />
        <Counter label="Tokens" value={formatInt(run?.tokens)} />
        <Counter label="Cost" value={formatCost(run?.costUsd)} />
        <Counter label="Filed" value={formatInt(run?.filed.length)} />
        <Counter label="Blocked" value={formatInt(run?.blocked)} tone={run && run.blocked > 0 ? "danger" : undefined} />
        <Counter
          label="Monitor"
          value={
            <span className={styles.monitorState}>
              <span className={`dot ${monitorState === "live" ? "dot-live" : ""}`} />
              {monitorState}
            </span>
          }
        />
      </div>

      <div className={styles.grid}>
        <RunTimeline />
        <div className={styles.rail}>
          <ApprovalsPanel />
          <TrapPack />
          <HarnessPanel />
        </div>
      </div>

      <AuditTrail />

      <ConnectPanel />
    </div>
  );
}
