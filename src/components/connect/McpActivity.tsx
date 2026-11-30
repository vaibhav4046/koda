"use client";

import { useResource, type AuditResponse } from "../api";
import styles from "./Connect.module.css";

const POLL_MS = 15000; // /api/audit re-verifies the whole hash chain; keep polling light
const MAX_ROWS = 20;

const VERDICT_CLASS: Record<string, string> = { BLOCK: styles.vBlock, REQUIRE_APPROVAL: styles.vApproval, ALLOW: styles.vAllow };

/** Last 20 audit entries written by MCP clients (actor "mcp" or "mcp:<client>"). */
export default function McpActivity() {
  const res = useResource<AuditResponse>("/api/audit", POLL_MS);
  const rows = (res.data?.entries ?? []).filter((e) => e.actor === "mcp" || e.actor.startsWith("mcp:")).slice(-MAX_ROWS).reverse();

  return (
    <section className={styles.activity} aria-labelledby="mcp-activity-title">
      <h3 id="mcp-activity-title" className="label">Recent MCP activity</h3>
      {res.error && <p className={styles.testFail}>{res.error}</p>}
      {res.isLoading && !res.data && <p className="muted"><span className="spinner" /> Loading…</p>}
      {res.data && rows.length === 0 && <p className="empty">No MCP calls yet. Connect a client and ask it something.</p>}
      {rows.length > 0 && (
        <ul className={styles.activityList}>
          {rows.map((e) => (
            <li key={e.id} className={styles.activityRow}>
              <span className={styles.client}>{e.actor === "mcp" ? "mcp (unnamed)" : e.actor.slice(4)}</span>
              <span className="mono">{e.action}</span>
              <span className={`${styles.verdict} ${VERDICT_CLASS[e.decision] ?? ""}`}>{e.decision}</span>
              <time className="muted" dateTime={e.ts}>{new Date(e.ts).toLocaleTimeString()}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
