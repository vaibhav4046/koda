"use client";

import { useState } from "react";
import type { Assignment } from "@/lib/types";
import { errorMessage, request, useResource } from "./api";
import { useKoda } from "./KodaContext";
import { formatCountdown, formatDate } from "./format";
import styles from "./Today.module.css";
import local from "./AssignmentsCard.module.css";

const POLL_MS = 15_000;

async function patch(slug: string, body: Record<string, unknown>): Promise<Assignment> {
  const res = await request(`/api/assignments/${slug}`, { method: "PATCH", body });
  return ((await res.json()) as { assignment: Assignment }).assignment;
}

function DuePrompt({ a, onSaved }: { a: Assignment; onSaved: () => void }) {
  const [due, setDue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await patch(a.slug, { due });
      onSaved();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };
  return (
    <form className={local.prompt} onSubmit={(e) => { e.preventDefault(); if (due) void save(); }}>
      <label htmlFor={`due-${a.slug}`} className={local.promptLabel}>Needs due date: none was stated, so KODA did not guess.</label>
      <div className={local.promptRow}>
        <input id={`due-${a.slug}`} type="date" value={due} onChange={(e) => setDue(e.target.value)} required />
        <button type="submit" className="btn btn-sm" disabled={!due || isSaving}>{isSaving ? "Saving" : "Set due date"}</button>
      </div>
      {error && <p className="error-line">{error}</p>}
    </form>
  );
}

function AssignmentItem({ a, now, onChange }: { a: Assignment; now: number; onChange: () => void }) {
  const { openStudio, toast } = useKoda();
  const c = a.due ? formatCountdown(a.due, now) : null;
  const tone = c?.isOverdue ? styles.overdue : c?.isSoon ? styles.soon : "";
  const toggle = async (slug: string, done: boolean) => {
    try {
      await patch(a.slug, { reading: { slug, done } });
      onChange();
    } catch (e) {
      toast(errorMessage(e), "danger");
    }
  };
  return (
    <li className={local.item}>
      <div className={styles.deadlineMain}>
        <span className={styles.deadlineTitle}>{a.title}</span>
        <span className={styles.deadlineMeta}>
          posted {formatDate(a.posted)}{a.due ? ` · due ${formatDate(a.due)}` : ""} · {a.topic}
        </span>
      </div>
      {c && <span className={`mono ${styles.countdown} ${tone}`}>{c.text}</span>}
      {!a.due && <DuePrompt a={a} onSaved={onChange} />}
      {a.readings.length > 0 ? (
        <ul className={local.plan} aria-label={`Reading plan for ${a.title}`}>
          {a.readings.map((r) => (
            <li key={r.slug} className={local.reading}>
              <input type="checkbox" checked={r.done} aria-label={`Mark ${r.slug} read`} onChange={(e) => void toggle(r.slug, e.target.checked)} />
              <button type="button" className={local.link} onClick={() => openStudio([r.slug])} title="Open this note in Studio">
                {r.slug}
              </button>
              {r.by && <span className="mono muted">by {formatDate(r.by)}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">Planning readings: the agent is sweeping papers on this topic.</p>
      )}
    </li>
  );
}

/** Today: posted assignments, due countdowns, backward reading plans, and the "needs due date" prompt. */
export default function AssignmentsCard() {
  const res = useResource<{ assignments: Assignment[] }>("/api/assignments", POLL_MS);
  const open = (res.data?.assignments ?? []).filter((a) => a.status !== "done");
  const now = Date.now();
  return (
    <section className={`panel ${styles.card}`} aria-labelledby="assignments-title">
      <div className={styles.cardHead}>
        <h2 id="assignments-title" className={styles.cardTitle}>Assignments</h2>
        <span className="mono muted">{open.length || ""}</span>
      </div>
      {res.isLoading && <div className="skeleton" style={{ height: 72 }} />}
      {!res.isLoading && res.error && <p className="error-line">{res.error}</p>}
      {!res.isLoading && !res.error && open.length === 0 && (
        <p className="empty">No assignments yet. Drop a brief into vault/assignments/inbox/ and KODA plans the reading.</p>
      )}
      <ul className={local.list}>
        {open.map((a) => <AssignmentItem key={a.slug} a={a} now={now} onChange={res.reload} />)}
      </ul>
    </section>
  );
}
