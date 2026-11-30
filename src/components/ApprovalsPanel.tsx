"use client";

import { useState } from "react";
import type { PendingApproval } from "@/lib/types";
import { errorMessage, postJson, useResource } from "./api";
import { useKoda } from "./KodaContext";
import { formatTime } from "./format";
import styles from "./Agent.module.css";

const POLL_MS = 5000;

export default function ApprovalsPanel() {
  const res = useResource<PendingApproval[]>("/api/approvals", POLL_MS);
  const { toast, refreshStatus } = useKoda();
  const [busyId, setBusyId] = useState<string | null>(null);
  const pending = (res.data ?? []).filter((a) => a.status === "pending");

  const decide = async (id: string, decision: "approve" | "deny") => {
    setBusyId(id);
    try {
      await postJson<unknown>("/api/approvals", { id, decision });
      toast(decision === "approve" ? "Approved" : "Denied");
      res.reload();
      refreshStatus();
    } catch (e: unknown) {
      toast(`Decision failed: ${errorMessage(e)}`, "danger");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className={`panel ${styles.side}`} aria-labelledby="approvals-title">
      <div className={styles.sectionHead}>
        <h2 id="approvals-title" className={styles.sectionTitle}>Pending approvals</h2>
        <span className={`mono ${pending.length ? styles.badgeLive : "muted"}`}>{pending.length}</span>
      </div>
      {res.isLoading && <div className="skeleton" style={{ height: 56 }} />}
      {!res.isLoading && res.error && <p className="error-line">{res.error}</p>}
      {!res.isLoading && !res.error && pending.length === 0 && <p className="empty">Nothing waiting on you.</p>}
      <ul className={styles.approvals}>
        {pending.map((a) => (
          <li key={a.id} className={styles.approval}>
            <div className={styles.approvalHead}>
              <span className="mono">{a.action}</span>
              <span className="mono muted">{formatTime(a.createdAt)}</span>
            </div>
            <p className={styles.approvalTarget}>{a.target}</p>
            <p className={styles.approvalReason}>
              {a.requestedBy}: {a.reason}
            </p>
            <div className={styles.approvalActions}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={busyId === a.id}
                onClick={() => void decide(a.id, "approve")}
              >
                Approve
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={busyId === a.id}
                onClick={() => void decide(a.id, "deny")}
              >
                Deny
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
