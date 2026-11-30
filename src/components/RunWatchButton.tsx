"use client";

import { useState } from "react";
import { errorMessage, postJson } from "./api";
import type { RunResponse } from "./api";
import { useKoda } from "./KodaContext";
import Icon from "./Icon";
import styles from "./Today.module.css";

/** Starts a manual watch run and follows it on the live monitor feed until run_end. */
export default function RunWatchButton() {
  const { killed, events, toast } = useKoda();
  const [runId, setRunId] = useState<string | null>(null);
  const [isStarting, setStarting] = useState(false);

  const runEvents = runId ? events.filter((e) => e.runId === runId) : [];
  const last = runEvents[runEvents.length - 1];
  const isRunning = runId !== null && last?.kind !== "run_end" && last?.kind !== "kill";

  const start = async () => {
    setStarting(true);
    try {
      const res = await postJson<RunResponse>("/api/agent/run", {});
      setRunId(res.runId);
      toast(`Watch run started · ${res.runId.slice(0, 8)}`);
    } catch (e: unknown) {
      toast(`Run failed to start: ${errorMessage(e)}`, "danger");
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className={styles.run}>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => void start()}
        disabled={killed || isStarting || isRunning}
        title={killed ? "Kill switch engaged" : undefined}
      >
        {isStarting || isRunning ? <span className="spinner" /> : <Icon name="play" size={14} />}
        {isRunning ? "Running" : "Run watch now"}
      </button>
      {last && (
        <p className={styles.runLine} aria-live="polite">
          <span className="mono">{last.agent}</span> {last.message}
        </p>
      )}
    </div>
  );
}
