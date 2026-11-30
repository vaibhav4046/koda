"use client";

import { useRef, useState } from "react";
import type { DragEvent } from "react";
import type { SnapResult } from "@/lib/snap";
import { errorMessage, postJson } from "./api";
import Icon from "./Icon";
import { useKoda } from "./KodaContext";
import styles from "./SnapLearn.module.css";

const MAX_BYTES = 4 * 1024 * 1024;
type Phase = { kind: "idle" } | { kind: "busy" } | { kind: "error"; message: string } | { kind: "done"; result: SnapResult };

async function readError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: unknown };
    return typeof body.error === "string" ? body.error : `${res.status}`;
  } catch {
    return `${res.status} ${res.statusText}`;
  }
}

/** Top-bar "Snap & learn": drop a lecture screenshot, get a plain-words explanation and the vault paper it comes from. */
export default function SnapLearn() {
  const { openNotebook } = useKoda();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [isOver, setOver] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const send = async (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > MAX_BYTES) {
      setPhase({ kind: "error", message: "Use a PNG or JPEG screenshot up to 4 MB." });
      return;
    }
    setPhase({ kind: "busy" });
    setSaved(null);
    const form = new FormData();
    form.append("image", file);
    try {
      const res = await fetch("/api/snap", { method: "POST", body: form, cache: "no-store" });
      if (!res.ok) throw new Error(await readError(res));
      setPhase({ kind: "done", result: (await res.json()) as SnapResult });
    } catch (err) {
      setPhase({ kind: "error", message: errorMessage(err) });
    }
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setOver(false);
    void send(e.dataTransfer.files[0]);
  };

  const save = async (r: SnapResult) => {
    const title = `Snap: ${r.likelyPaper || "lecture screenshot"}`.slice(0, 140);
    const links = r.matches.map((s) => `[[${s}]]`).join(", ");
    const text = `${r.explanation}\n\n## Visible text\n${r.extractedText}${links ? `\n\nRelated: ${links}` : ""}`;
    try {
      await postJson("/api/vault", { title, text });
      setSaved("Saved to your vault as a note (the image itself is not stored).");
    } catch (err) {
      setSaved(`Could not save: ${errorMessage(err)}`);
    }
  };

  const open = (slug: string) => {
    dialogRef.current?.close();
    openNotebook({ title: "Snap & learn", emoji: "📸", slugs: [slug] });
  };

  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => dialogRef.current?.showModal()} aria-label="Snap and learn from a screenshot" title="Snap & learn: explain a screenshot">
        <Icon name="doc" size={14} />
      </button>
      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="snap-title" onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}>
        <div className={styles.head}>
          <h2 id="snap-title" className="serif">Snap &amp; learn</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => dialogRef.current?.close()} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <label
          className={styles.drop}
          data-over={isOver ? "true" : undefined}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <input type="file" accept="image/png,image/jpeg" onChange={(e) => void send(e.target.files?.[0])} />
          <span>Drop a slide or figure screenshot, or click to choose (PNG/JPEG, up to 4 MB)</span>
        </label>
        {phase.kind === "busy" && <p className={styles.muted}><span className="spinner" /> Reading the image…</p>}
        {phase.kind === "error" && <p className="error-line" role="alert">{phase.message}</p>}
        {phase.kind === "done" && (
          <div className={styles.result} aria-live="polite">
            {phase.result.likelyPaper && <p className="label">Likely source: {phase.result.likelyPaper}</p>}
            <p>{phase.result.explanation || "The model returned no explanation."}</p>
            {phase.result.extractedText && (
              <details>
                <summary>Visible text</summary>
                <pre className={styles.pre}>{phase.result.extractedText}</pre>
              </details>
            )}
            <div className={styles.actions}>
              {phase.result.matches.map((slug) => (
                <button key={slug} type="button" className="btn btn-sm" onClick={() => open(slug)}>
                  Open [[{slug}]]
                </button>
              ))}
              <button type="button" className="btn btn-primary btn-sm" onClick={() => void save(phase.result)}>
                Add to notebook
              </button>
            </div>
            {saved && <p className={styles.muted}>{saved}</p>}
          </div>
        )}
      </dialog>
    </>
  );
}
