"use client";

import { useResource } from "./api";
import type { HarnessResponse } from "./api";
import { formatDate } from "./format";
import styles from "./Agent.module.css";

function Chips({ items, tone }: { items: string[]; tone?: "glow" }) {
  if (items.length === 0) return <span className="muted">none</span>;
  return (
    <div className={styles.chips}>
      {items.map((t) => (
        <span key={t} className={`chip ${tone === "glow" ? "chip-glow" : ""}`}>
          {t}
        </span>
      ))}
    </div>
  );
}

export default function HarnessPanel() {
  const res = useResource<HarnessResponse>("/api/harness");
  const h = res.data?.harness;

  return (
    <section className={`panel ${styles.side}`} aria-labelledby="harness-title">
      <div className={styles.sectionHead}>
        <h2 id="harness-title" className={styles.sectionTitle}>Your harness</h2>
        {h && <span className="mono muted">v{h.version}</span>}
      </div>
      {res.isLoading && <div className="skeleton" style={{ height: 80 }} />}
      {!h && !res.isLoading && res.error && <p className="empty">Harness not built yet. It learns from likes, skips and dislikes.</p>}
      {h && (
        <>
          <div className={styles.evidence}>
            {(["likes", "skips", "dislikes", "authored"] as const).map((k) => (
              <div key={k}>
                <span className={`mono ${styles.evidenceValue}`}>{h.evidence[k]}</span>
                <span className="label">{k}</span>
              </div>
            ))}
          </div>
          {h.heldOut && (
            <div className={styles.heldOut}>
              <span className="label">Held-out NDCG@5</span>
              <span className="mono">
                {h.heldOut.oldScore?.toFixed(3) ?? "—"} → {h.heldOut.newScore?.toFixed(3) ?? "—"}
              </span>
              <span className={`chip ${h.heldOut.gate === "improved" ? "chip-glow" : ""}`}>{h.heldOut.gate.replace("-", " ")}</span>
            </div>
          )}
          <div className={styles.harnessRow}>
            <span className="label">Deep topics</span>
            <Chips items={h.route.deepTopics} tone="glow" />
          </div>
          <div className={styles.harnessRow}>
            <span className="label">Blocked topics</span>
            <Chips items={h.keep.blockTopics} />
          </div>
          {h.guidance.length > 0 && (
            <ul className={styles.guidance}>
              {h.guidance.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          )}
          <span className={`mono ${styles.builtAt}`}>built {formatDate(h.builtAt)}</span>
        </>
      )}
    </section>
  );
}
