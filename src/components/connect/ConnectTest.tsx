"use client";

import { useState } from "react";
import { errorMessage } from "../api";
import styles from "./Connect.module.css";

interface ToolRow { name: string; write: boolean }
type TestState = { kind: "idle" } | { kind: "running" } | { kind: "ok"; tools: ToolRow[] } | { kind: "fail"; message: string };
interface RpcReply { result?: { tools?: { name: string }[] }; error?: { message: string } }

const rpc = (id: number, method: string, params: Record<string, unknown> = {}) => ({ jsonrpc: "2.0", id, method, params });

/** Runs a real MCP handshake (initialize + tools/list) against /api/mcp, exactly as a client would. */
async function runTest(token: string, writeNames: Set<string>): Promise<ToolRow[]> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token.trim()) headers.Authorization = `Bearer ${token.trim()}`;
  const init = await fetch("/api/mcp?client=koda-connect-test", {
    method: "POST", headers, cache: "no-store",
    body: JSON.stringify(rpc(1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "koda-connect-test", version: "1" } })),
  });
  if (init.status === 401) throw new Error("401 unauthorized: paste the right KODA_MCP_TOKEN above");
  if (!init.ok) throw new Error(`initialize failed: HTTP ${init.status}`);
  const session = init.headers.get("mcp-session-id");
  const list = await fetch("/api/mcp", {
    method: "POST", cache: "no-store",
    headers: session ? { ...headers, "Mcp-Session-Id": session } : headers,
    body: JSON.stringify(rpc(2, "tools/list")),
  });
  const reply = (await list.json()) as RpcReply;
  if (!list.ok || reply.error) throw new Error(reply.error?.message ?? `tools/list failed: HTTP ${list.status}`);
  return (reply.result?.tools ?? []).map((t) => ({ name: t.name, write: writeNames.has(t.name) }));
}

export default function ConnectTest({ token, writeNames }: { token: string; writeNames: Set<string> }) {
  const [state, setState] = useState<TestState>({ kind: "idle" });

  const handleTest = async () => {
    setState({ kind: "running" });
    try {
      setState({ kind: "ok", tools: await runTest(token, writeNames) });
    } catch (err) {
      setState({ kind: "fail", message: errorMessage(err) });
    }
  };

  return (
    <div className={styles.test}>
      <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleTest()} disabled={state.kind === "running"}>
        {state.kind === "running" && <span className="spinner" />}
        Test connection
      </button>
      <div aria-live="polite">
        {state.kind === "ok" && (
          <>
            <p className={styles.testOk}>✓ Connected: {state.tools.length} tools ({state.tools.filter((t) => !t.write).length} read, {state.tools.filter((t) => t.write).length} write)</p>
            <ul className={styles.toolList}>
              {state.tools.map((t) => (
                <li key={t.name} className={`mono ${t.write ? styles.toolWrite : ""}`}>
                  {t.name} <span className={styles.toolKind}>{t.write ? "write" : "read"}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {state.kind === "fail" && <p className={styles.testFail}>✕ {state.message}</p>}
      </div>
    </div>
  );
}
