"use client";

import { useKoda } from "./KodaContext";
import Icon from "./Icon";
import SnapLearn from "./SnapLearn";
import { TABS } from "./tabs";
import styles from "./TopBar.module.css";

function StatusPill() {
  const { status, statusError } = useKoda();
  const online = status !== null && statusError === null;
  const provider = status?.llm ?? "—";
  const label = online ? `${provider} · online` : statusError ? "offline" : "connecting";
  return (
    <span className={styles.status} title={statusError ?? `LLM provider: ${provider}`}>
      <span className={`dot ${online ? "dot-live" : ""}`} />
      <span className="mono">{label}</span>
    </span>
  );
}

function KillSwitch() {
  const { killed, isKillPending, setKill } = useKoda();
  if (killed) {
    return (
      <button
        type="button"
        className={`btn ${styles.resume}`}
        onClick={() => void setKill(false)}
        disabled={isKillPending}
        aria-label="Resume agent (reset kill switch)"
      >
        {isKillPending ? <span className="spinner" /> : <Icon name="refresh" />}
        <span>Resume</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      className={`btn ${styles.kill}`}
      onClick={() => void setKill(true)}
      disabled={isKillPending}
      aria-label="Engage kill switch: halt all agent actions"
    >
      {isKillPending ? <span className="spinner" /> : <Icon name="power" />}
      <span>Kill switch</span>
    </button>
  );
}

/** Agent monitor as an icon: live dot while a sweep runs, red when killed, count of approvals waiting. */
function AgentButton() {
  const { tab, setTab, status, killed } = useKoda();
  const running = status?.lastRun?.status === "running";
  const pending = status?.pendingApprovals ?? 0;
  const state = killed ? "killed" : running ? "sweeping" : "idle";
  return (
    <button
      type="button"
      className={`btn ${styles.agent}`}
      aria-current={tab === "agent" ? "page" : undefined}
      onClick={() => setTab("agent")}
      aria-label={`Agent monitor (${state}${pending ? `, ${pending} approvals waiting` : ""})`}
      title={`Agent: ${state}`}
    >
      <Icon name="agent" />
      <span className={`dot ${killed ? "dot-danger" : "dot-live"} ${styles.agentDot}`} data-running={running ? "true" : undefined} aria-hidden="true" />
      {pending > 0 && <span className={styles.agentCount}>{pending}</span>}
    </button>
  );
}

export default function TopBar() {
  const { tab, setTab, setCallOpen, killed } = useKoda();
  return (
    <header className={styles.bar}>
      <div className={styles.capsule}>
        <span className={styles.wordmark} aria-label="KODA">
          KODA<span className={styles.mark} aria-hidden="true" />
        </span>
        <nav className={styles.tabs} aria-label="Sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              className={styles.tab}
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className={styles.right}>
        <SnapLearn />
        <StatusPill />
        <AgentButton />
        <button
          type="button"
          className={`btn btn-primary ${styles.call}`}
          onClick={() => setCallOpen(true)}
          disabled={killed}
          aria-label="Start voice call with KODA"
        >
          <Icon name="phone" />
          <span className={styles.hideSm}>Call</span>
        </button>
          <KillSwitch />
        </div>
      </div>
    </header>
  );
}
