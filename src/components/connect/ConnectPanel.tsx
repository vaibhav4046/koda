"use client";

import { useState, type ReactNode } from "react";
import { useResource } from "../api";
import ConnectTest from "./ConnectTest";
import McpActivity from "./McpActivity";
import { ClaudeLogo, CursorLogo, HermesLogo, McpLogo, OpenAILogo, OpenClawLogo, VSCodeLogo } from "./logos";
import { TOKEN_PLACEHOLDER, buildGuides, type ClientId, type McpInfo, type Snippet } from "./snippets";
import styles from "./Connect.module.css";

const LOGOS: Record<ClientId, ReactNode> = {
  "claude-code": <ClaudeLogo size={18} />,
  "claude-desktop": <ClaudeLogo size={18} />,
  codex: <OpenAILogo size={18} />,
  cursor: <CursorLogo size={18} />,
  vscode: <VSCodeLogo size={18} />,
  chatgpt: <OpenAILogo size={18} />,
  hermes: <HermesLogo size={18} />,
  openclaw: <OpenClawLogo size={18} />,
  other: <McpLogo size={18} />,
};

/** navigator.clipboard, falling back to selecting the text for a manual copy (insecure origins, old browsers). */
async function copyText(text: string, fallbackEl: HTMLElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (!fallbackEl) return false;
    const range = document.createRange();
    range.selectNodeContents(fallbackEl);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    return document.execCommand("copy");
  }
}

function CodeBlock({ snippet }: { snippet: Snippet }) {
  const [copied, setCopied] = useState<"idle" | "ok" | "manual">("idle");
  const [pre, setPre] = useState<HTMLPreElement | null>(null);
  const handleCopy = async () => {
    setCopied((await copyText(snippet.code, pre)) ? "ok" : "manual");
    window.setTimeout(() => setCopied("idle"), 1800);
  };
  return (
    <figure className={styles.snippet}>
      <figcaption className={styles.snippetHead}>
        <span className="label">{snippet.label}</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void handleCopy()}>
          {copied === "ok" ? "Copied" : copied === "manual" ? "Selected: press Ctrl+C" : "Copy"}
        </button>
      </figcaption>
      <pre ref={setPre} className={`mono ${styles.code}`} data-lang={snippet.lang}>{snippet.code}</pre>
    </figure>
  );
}

export default function ConnectPanel() {
  const info = useResource<McpInfo>("/api/mcp?info=1");
  const [client, setClient] = useState<ClientId>("claude-code");
  const [token, setToken] = useState("");

  if (info.isLoading) return <section className={`panel ${styles.panel}`}><span className="spinner" /> Loading connection details…</section>;
  if (!info.data) return <section className={`panel ${styles.panel}`}><p className="empty">Could not load /api/mcp?info=1: {info.error}</p></section>;

  const guides = buildGuides(info.data, token);
  const guide = guides.find((g) => g.id === client) ?? guides[0];
  const writeNames = new Set(info.data.tools.filter((t) => t.write).map((t) => t.name));

  return (
    <section className={`panel ${styles.panel}`} aria-labelledby="connect-title">
      <header className={styles.head}>
        <div>
          <h2 id="connect-title" className={styles.title}>Connect your agent</h2>
          <p className="muted">
            Give Claude, Codex, Hermes, OpenClaw or any MCP client KODA&apos;s {info.data.tools.length} tools. Writes still go through the policy gate, the kill switch and the audit log, tagged with the client&apos;s name.
          </p>
        </div>
      </header>

      <div className={styles.picker} role="tablist" aria-label="Agent client">
        {guides.map((g) => (
          <button key={g.id} type="button" role="tab" aria-selected={g.id === client} className={`chip ${styles.clientChip}`} onClick={() => setClient(g.id)}>
            <span className={styles.logo} aria-hidden="true">{LOGOS[g.id]}</span>
            {g.name}
          </button>
        ))}
      </div>

      {info.data.tokenRequired && (
        <label className={styles.token}>
          <span className="label">KODA_MCP_TOKEN is set: paste it to fill the snippets (stays in this tab)</span>
          <input type="password" className={`mono ${styles.tokenInput}`} value={token} onChange={(e) => setToken(e.target.value)} placeholder={TOKEN_PLACEHOLDER} autoComplete="off" />
        </label>
      )}

      <div className={styles.guide} role="tabpanel" aria-label={guide.name}>
        <p className={styles.badgeRow}>
          <span className={`chip ${guide.verified ? "chip-leaf" : ""}`}>{guide.verified ? "Format verified from docs" : "Generic MCP: check your client's MCP docs"}</span>
          {guide.docsUrl && <a href={guide.docsUrl} target="_blank" rel="noopener noreferrer" className={styles.docs}>Docs ↗</a>}
        </p>
        <p>{guide.intro}</p>
        {guide.snippets.map((s) => <CodeBlock key={s.label} snippet={s} />)}
        {guide.skill && (
          <>
            <h3 className="label">Install as a skill</h3>
            <p className="muted">skills/koda/SKILL.md teaches the agent to check your vault first, cite [[slugs]] and leave deletes to you.</p>
            <CodeBlock snippet={guide.skill} />
          </>
        )}
        {!info.data.tokenRequired && (
          <p className="muted">Set KODA_MCP_TOKEN in .env to require a bearer token. Recommended before you expose KODA beyond localhost.</p>
        )}
      </div>

      <ConnectTest token={token} writeNames={writeNames} />
      <McpActivity />
    </section>
  );
}
