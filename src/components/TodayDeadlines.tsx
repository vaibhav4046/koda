"use client";

import { useEffect, useState } from "react";
import type { Deadline } from "@/lib/types";
import { formatCountdown, formatDate } from "./format";
import styles from "./Today.module.css";

interface DeadlinesProps {
  deadlines: Deadline[];
  isLoading: boolean;
  error: string | null;
}

const TICK_MS = 30_000;

export default function Deadlines({ deadlines, isLoading, error }: DeadlinesProps) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  const sorted = [...deadlines].sort((a, b) => a.due.localeCompare(b.due));

  return (
    <section className={`panel ${styles.card}`} aria-labelledby="deadlines-title">
      <div className={styles.cardHead}>
        <h2 id="deadlines-title" className={styles.cardTitle}>Deadlines</h2>
        <span className="mono muted">{sorted.length || ""}</span>
      </div>
      {isLoading && <div className="skeleton" style={{ height: 72 }} />}
      {!isLoading && error && <p className="error-line">{error}</p>}
      {!isLoading && !error && sorted.length === 0 && <p className="empty">No deadlines tracked.</p>}
      <ul className={styles.deadlines}>
        {sorted.map((d) => {
          const c = formatCountdown(d.due, now);
          const tone = c.isOverdue ? styles.overdue : c.isSoon ? styles.soon : "";
          return (
            <li key={d.id} className={styles.deadline}>
              <div className={styles.deadlineMain}>
                <span className={styles.deadlineTitle}>{d.title}</span>
                <span className={styles.deadlineMeta}>
                  {d.kind} · {formatDate(d.due)}
                </span>
              </div>
              <span className={`mono ${styles.countdown} ${tone}`}>{c.text}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
