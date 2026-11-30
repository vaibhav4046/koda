"use client";

import { useState } from "react";
import { errorMessage, postJson } from "./api";
import { useKoda } from "./KodaContext";
import styles from "./ImportHistory.module.css";

type Kind = "takeout" | "bibtex" | "ris" | "drive" | "notion";
interface Preview { kind: Kind; total: number; kept: number; topics: { topic: string; weight: number }[]; ids: number }
interface ImportResponse { preview: Preview; applied?: { signal: string; topics: string[]; ids: number; harnessVersion: number } }

const MAX_BYTES = 5 * 1024 * 1024;
const KINDS: { id: Kind; label: string; hint: string; accept?: string }[] = [
  { id: "takeout", label: "YouTube history", hint: "Google Takeout → YouTube → history → watch-history.json", accept: ".json,application/json" },
  { id: "bibtex", label: "BibTeX", hint: "Google Scholar “My library” → Export → BibTeX (also Zotero, Mendeley)", accept: ".bib,.txt" },
  { id: "ris", label: "RIS", hint: "Zotero / Mendeley / Scholar export in RIS format", accept: ".ris,.txt" },
  { id: "drive", label: "Drive folder", hint: "A Google Drive for desktop folder on this computer, e.g. D:\\My Drive\\Papers" },
  { id: "notion", label: "Notion export", hint: "Notion export folder — no Notion login needed: Settings → Export → Markdown & CSV, unzip, paste the folder path" },
];
const NOUN: Record<Kind, string> = { takeout: "videos", bibtex: "entries", ris: "records", drive: "files", notion: "pages" };
const KEPT: Record<Kind, string> = { takeout: "science/tech", bibtex: "with titles", ris: "with titles", drive: "readable", notion: "readable" };

/** "Teach KODA your taste": local, private history imports with a preview you can untick before applying. */
export default function ImportHistory({ onClose }: { onClose: () => void }) {
  const { toast } = useKoda();
  const [kind, setKind] = useState<Kind>("takeout");
  const [text, setText] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [folder, setFolder] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [keep, setKeep] = useState<Set<string>>(new Set());
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const meta = KINDS.find((k) => k.id === kind) ?? KINDS[0];

  const reset = (next: Kind) => {
    setKind(next);
    setText(null);
    setFileName("");
    setPreview(null);
    setError(null);
  };

  const pick = async (file: File | undefined) => {
    setPreview(null);
    setError(null);
    if (!file) return;
    if (file.size > MAX_BYTES) return setError("That file is larger than 5 MB.");
    setFileName(file.name);
    setText(await file.text());
  };

  const send = async (apply: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const source = kind === "drive" || kind === "notion" ? { folder } : { text };
      const r = await postJson<ImportResponse>("/api/import", { kind, ...source, apply, topics: [...keep] });
      if (!apply) {
        setPreview(r.preview);
        setKeep(new Set(r.preview.topics.map((t) => t.topic)));
      } else if (r.applied) {
        toast(`Taste updated from ${r.preview.kept} ${NOUN[kind]}: ${r.applied.topics.slice(0, 4).join(", ")} (harness v${r.applied.harnessVersion})`);
        onClose();
      }
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const toggle = (topic: string) => setKeep((prev) => {
    const next = new Set(prev);
    if (next.has(topic)) next.delete(topic);
    else next.add(topic);
    return next;
  });

  const isFolder = kind === "drive" || kind === "notion";
  const isReady = isFolder ? folder.trim().length > 0 : text !== null;

  return (
    <div className={styles.wrap} role="group" aria-labelledby="import-title">
      <h3 id="import-title" className={styles.title}>Teach KODA your taste</h3>
      <p className="muted">
        Everything runs on this computer. There is no Google sign-in: export the file yourself, pick it here, and only topic counts are kept. The raw file is never stored.
      </p>
      <div className={styles.kinds} role="radiogroup" aria-label="What to import">
        {KINDS.map((k) => (
          <button key={k.id} type="button" role="radio" aria-checked={kind === k.id} className="chip" onClick={() => reset(k.id)}>{k.label}</button>
        ))}
      </div>
      <p className="mono muted">{meta.hint}</p>
      {isFolder ? (
        <input className="input" value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="Folder path" aria-label="Drive folder path" />
      ) : (
        <label className={styles.file}>
          <input type="file" accept={meta.accept} onChange={(e) => void pick(e.target.files?.[0])} />
          <span>{fileName || "Choose a file (max 5 MB)"}</span>
        </label>
      )}
      {error && <p className="error-line">{error}</p>}
      {preview && (
        <div className={styles.preview} aria-live="polite">
          <p>
            Found <strong>{preview.total}</strong> {NOUN[kind]} → <strong>{preview.kept}</strong> {KEPT[kind]}
            {preview.ids > 0 && <> · {preview.ids} arXiv/DOI ids marked as read</>}. Untick any topic you don’t want:
          </p>
          <div className={styles.topics}>
            {preview.topics.map((t) => (
              <label key={t.topic} className={styles.topic}>
                <input type="checkbox" checked={keep.has(t.topic)} onChange={() => toggle(t.topic)} />
                {t.topic}
              </label>
            ))}
          </div>
          {preview.topics.length === 0 && <p className="muted">No topics found in this file.</p>}
        </div>
      )}
      <div className={styles.actions}>
        {!preview ? (
          <button type="button" className="btn btn-primary" disabled={!isReady || isBusy} onClick={() => void send(false)}>{isBusy ? "Reading…" : "Preview"}</button>
        ) : (
          <button type="button" className="btn btn-primary" disabled={keep.size === 0 || isBusy} onClick={() => void send(true)}>{isBusy ? "Applying…" : `Apply ${keep.size} topics`}</button>
        )}
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}
