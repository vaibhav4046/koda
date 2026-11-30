"use client";

import { useState } from "react";
import { errorMessage, getJson, request } from "@/components/api";
import { resolveShare } from "@/lib/share/resolve";
import styles from "./Share.module.css";

interface Props { title?: string; text?: string; url?: string }
interface Filed { status?: string; slug?: string; reason?: string; approvalId?: string }
interface NotebookList { notebooks: { id: string; title: string }[] }

const DAILY_ID = "daily-curiosity";

async function addToDaily(slug: string): Promise<string> {
  const { notebooks } = await getJson<NotebookList>("/api/notebooks");
  const nb = notebooks.find((n) => n.id === DAILY_ID || n.id === "nb_daily" || n.title.toLowerCase() === "daily curiosity");
  if (!nb) throw new Error("the Daily Curiosity notebook does not exist yet");
  await request(`/api/notebooks/${encodeURIComponent(nb.id)}`, { method: "PATCH", body: { addSlugs: [slug] } });
  return nb.title;
}

/**
 * One tap to file what the phone shared: arXiv / Hugging Face / arXiv-DOI links become papers, anything else a
 * web source note. Filing goes through /api/vault (policy-gated and audited), then into Daily Curiosity.
 * A tap is required so a link to /share can never write to the vault on its own.
 */
export default function SharePanel({ title, text, url }: Props) {
  const item = resolveShare({ title, text, url });
  const [state, setState] = useState<{ kind: "idle" | "busy" | "done" | "error"; message?: string }>({ kind: "idle" });

  const save = async () => {
    if (!item) return;
    setState({ kind: "busy" });
    try {
      const body = item.kind === "paper" ? { title: item.title, url: item.url } : { title: item.title, text: item.note };
      const res = await request("/api/vault", { body });
      const filed = (await res.json()) as Filed;
      if (!filed.slug || (filed.status && filed.status !== "filed")) throw new Error(filed.reason ?? (filed.approvalId ? "waiting for your approval in KODA" : "not filed"));
      const nb = await addToDaily(filed.slug);
      setState({ kind: "done", message: `Saved to ${nb} — it'll be in tomorrow's audio brief.` });
    } catch (e: unknown) {
      setState({ kind: "error", message: errorMessage(e) });
    }
  };

  return (
    <main className={styles.page}>
      <section className={`panel ${styles.card}`} aria-labelledby="share-title">
        <h1 id="share-title" className="display display-section">Save to KODA</h1>
        {!item ? (
          <p className="error-line">Nothing to save: only http(s) links can be shared to KODA.</p>
        ) : (
          <>
            <p className={styles.kind}>{item.kind === "paper" ? `Paper · arXiv ${item.arxivId}` : "Web page · saved as a source note"}</p>
            <p className={`serif ${styles.title}`}>{item.title}</p>
            <p className="mono muted">{item.url}</p>
          </>
        )}
        {state.kind === "done" && <p className={styles.done} role="status">{state.message}</p>}
        {state.kind === "error" && <p className="error-line" role="alert">Not saved: {state.message}</p>}
        <div className={styles.actions}>
          {item && state.kind !== "done" && (
            <button type="button" className="btn btn-primary" disabled={state.kind === "busy"} onClick={() => void save()}>
              {state.kind === "busy" ? "Saving…" : "Save to Daily Curiosity"}
            </button>
          )}
          <a className="btn" href="/">Open KODA</a>
        </div>
        <p className="muted">
          Works from the share sheet when KODA is installed as an app on Android (Chrome). iPhone Safari doesn&apos;t support share targets yet.
        </p>
      </section>
    </main>
  );
}
