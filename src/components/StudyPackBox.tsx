"use client";

import { useState } from "react";
import { useKoda } from "./KodaContext";
import styles from "./StudyPackBox.module.css";

interface Step { agent: string; title: string; detail: string; ms: number }
interface Paper { slug: string; title: string; alreadyHad: boolean }
interface Result { notebookId: string; notebookTitle: string; emoji: string; packBody: string; papers: Paper[]; tookMs: number; slugs: string[] }

/** Parses one SSE frame ("event: x\ndata: {...}") into its event name and JSON payload. */
function parseFrame(frame: string): { event: string; data: unknown } | null {
  const event = frame.match(/^event: (.+)$/m)?.[1];
  const data = frame.match(/^data: (.+)$/m)?.[1];
  if (!event || !data) return null;
  try {
    return { event, data: JSON.parse(data) as unknown };
  } catch {
    return null;
  }
}

export default function StudyPackBox() {
  const { openNotebook } = useKoda();
  const [link, setLink] = useState("");
  const [transcript, setTranscript] = useState("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [isRunning, setRunning] = useState(false);

  const run = async () => {
    if (!link.trim() || isRunning) return;
    setRunning(true);
    setSteps([]);
    setResult(null);
    setError("");
    try {
      const res = await fetch("/api/studypack", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ link, transcript }) });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `request failed (${res.status})`);
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        const frames = buf.split("\n\n");
        buf = frames.pop() ?? "";
        for (const f of frames.map(parseFrame)) {
          if (f?.event === "step") setSteps((s) => [...s, f.data as Step]);
          if (f?.event === "done") setResult(f.data as Result);
          if (f?.event === "error") setError((f.data as { error: string }).error);
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Study pack failed");
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className={styles.box} aria-labelledby="studypack-heading">
      <h2 id="studypack-heading" className={styles.heading}>Turn any link into a 5-minute reading pack</h2>
      <form className={styles.row} onSubmit={(e) => { e.preventDefault(); void run(); }}>
        <label className={styles.field}>
          <span className="sr-only">Link</span>
          <input type="text" inputMode="url" placeholder="Paste any link — YouTube, arXiv, blog…" value={link} onChange={(e) => setLink(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary" disabled={isRunning || !link.trim()}>
          {isRunning ? <span className="spinner" aria-hidden="true" /> : null}
          {isRunning ? "Reading…" : "Build pack"}
        </button>
      </form>
      <details className={styles.more}>
        <summary>Paste transcript (optional)</summary>
        <textarea rows={4} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="Paste the video transcript to find more cited papers" />
      </details>

      {steps.length > 0 && (
        <ol className={styles.steps} aria-live="polite" aria-label="Thinking steps">
          {steps.map((s, i) => (
            <li key={i} className={styles.step}>
              <span className={styles.dot} aria-hidden="true" />
              <div>
                <strong>{s.title}</strong> <span className={styles.agent}>{s.agent} · {(s.ms / 1000).toFixed(1)} s</span>
                <p>{s.detail}</p>
              </div>
            </li>
          ))}
          {isRunning && <li className={`${styles.step} ${styles.pending}`}><span className={styles.dot} aria-hidden="true" /><div>Working…</div></li>}
        </ol>
      )}

      {error && <p role="alert" className={styles.error}>{error}</p>}

      {result && (
        <div className={styles.result}>
          <div className={styles.resultHead}>
            <strong>Done in {Math.round(result.tookMs / 1000)} s</strong>
            <span>{result.papers.length} paper{result.papers.length === 1 ? "" : "s"} found</span>
            <button type="button" className="btn btn-primary" onClick={() => openNotebook({ id: result.notebookId, title: result.notebookTitle, emoji: result.emoji, slugs: result.slugs })}>
              Open notebook
            </button>
          </div>
          <pre className={styles.pack}>{result.packBody}</pre>
        </div>
      )}
    </section>
  );
}
