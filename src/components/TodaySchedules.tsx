"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { errorMessage, postJson } from "./api";
import type { ScheduleResponse } from "./api";
import { useKoda } from "./KodaContext";
import Icon from "./Icon";
import styles from "./Today.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Schedules() {
  const { status, refreshStatus, toast } = useKoda();
  const [text, setText] = useState("");
  const [clarify, setClarify] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setSaving] = useState(false);
  const schedules = status?.schedules ?? [];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setSaving(true);
    setError(null);
    try {
      const res = await postJson<ScheduleResponse>("/api/schedule", { text: value });
      if (res.clarify) {
        setClarify(res.clarify);
      } else if (res.schedule) {
        setClarify(null);
        setText("");
        toast(`Scheduled ${res.schedule.topic} daily at ${pad(res.schedule.hour)}:${pad(res.schedule.minute)}`);
        refreshStatus();
      }
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={`panel ${styles.card}`} aria-labelledby="schedules-title">
      <div className={styles.cardHead}>
        <h2 id="schedules-title" className={styles.cardTitle}>Schedules</h2>
        <span className="mono muted">{schedules.length || ""}</span>
      </div>
      {schedules.length === 0 ? (
        <p className="empty">No schedules.</p>
      ) : (
        <ul className={styles.schedules}>
          {schedules.map((s) => (
            <li key={s.id} className={styles.schedule}>
              <span className={`mono ${styles.time}`}>
                {pad(s.hour)}:{pad(s.minute)}
              </span>
              <span className={styles.topic}>{s.topic}</span>
              <span className={`dot ${s.enabled ? "dot-live" : ""}`} title={s.enabled ? "enabled" : "paused"} />
            </li>
          ))}
        </ul>
      )}
      <form className={styles.scheduleForm} onSubmit={(e) => void submit(e)}>
        <label htmlFor="schedule-input" className="sr-only">
          New schedule in plain language
        </label>
        <input
          id="schedule-input"
          className="input"
          placeholder="Every weekday at 7am, watch diffusion models"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isSaving}
        />
        <button type="submit" className="btn" disabled={isSaving || !text.trim()} aria-label="Add schedule">
          {isSaving ? <span className="spinner" /> : <Icon name="plus" size={14} />}
        </button>
      </form>
      {clarify && (
        <p className={styles.clarify} role="status">
          {clarify}
        </p>
      )}
      {error && <p className="error-line">{error}</p>}
    </section>
  );
}
