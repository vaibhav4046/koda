"use client";

import { useState } from "react";
import { postJson, useResource } from "./api";
import type { AuditResponse } from "./api";
import { formatTime } from "./format";
import Icon from "./Icon";
import styles from "./Agent.module.css";

const POLL_MS = 8000;
const MAX_ROWS = 40;

interface TamperResult { before: { valid: boolean; count: number }; after: { valid: boolean; count: number; brokenAt?: number }; tamperedAt: number }

export default function AuditTrail() {
  const res = useResource<AuditResponse>("/api/audit", POLL_MS);
  const verify = res.data?.verify;
  const rows = [...(res.data?.entries ?? [])].reverse().slice(0, MAX_ROWS);
  const [tamper, setTamper] = useState<TamperResult | null>(null);
  const [busy, setBusy] = useState(false);

  const runTamper = async () => {
    setBusy(true);
    try {
      setTamper(await postJson<TamperResult>("/api/audit/tamper", {}));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`panel ${styles.audit}`} aria-labelledby="audit-title">
      <div className={styles.sectionHead}>
        <h2 id="audit-title" className={styles.sectionTitle}>Audit trail</h2>
        {verify && (
          <span className={`chip ${verify.valid ? "chip-glow" : "chip-danger"}`}>
            <Icon name={verify.valid ? "shield" : "x"} size={12} />
            {verify.valid ? "Chain verified" : `Chain broken${verify.brokenAt !== undefined ? ` at ${verify.brokenAt}` : ""}`}
            <span className="mono">· {verify.count}</span>
          </span>
        )}
        <button type="button" className="btn btn-sm" onClick={() => void runTamper()} disabled={busy} title="Tamper with a throwaway copy of the audit log">
          {busy ? <span className="spinner" /> : <Icon name="shield" size={12} />}
          Verify / tamper test
        </button>
      </div>
      {tamper && (
        <p className="mono muted" aria-live="polite">
          Copy before: {tamper.before.valid ? "valid" : "invalid"} ({tamper.before.count}) · after tampering at line {tamper.tamperedAt}: {tamper.after.valid ? "still valid" : `broken at ${tamper.after.brokenAt}`}
        </p>
      )}
      {res.isLoading && <div className="skeleton" style={{ height: 120 }} />}
      {!res.isLoading && res.error && <p className="error-line">{res.error}</p>}
      {!res.isLoading && !res.error && rows.length === 0 && <p className="empty">No audit entries yet.</p>}
      {rows.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Actor</th>
                <th scope="col">Action</th>
                <th scope="col">Target</th>
                <th scope="col">Decision</th>
                <th scope="col">Reason</th>
                <th scope="col">Hash</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td className="mono">{formatTime(e.ts)}</td>
                  <td>{e.actor}</td>
                  <td className="mono">{e.action}</td>
                  <td className={styles.cellTarget} title={e.target}>
                    {e.target}
                  </td>
                  <td>
                    <span className={`${styles.verdict} ${e.decision === "BLOCK" ? styles.verdictBlock : ""}`}>
                      {e.decision}
                    </span>
                  </td>
                  <td className={styles.cellReason} title={e.reason}>
                    {e.reason}
                  </td>
                  <td className={`mono ${styles.cellHash}`} title={`prev ${e.prevHash}`}>
                    {e.entryHash.slice(0, 10)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
