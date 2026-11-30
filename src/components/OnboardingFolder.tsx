"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { errorMessage, postJson } from "./api";
import type { FolderScan } from "./onboardingTypes";
import styles from "./Onboarding.module.css";

interface OnboardingFolderProps {
  scan: FolderScan | null;
  kept: string[];
  onScan: (scan: FolderScan) => void;
  onToggle: (topic: string) => void;
}

/** Step 2: learn topics from one local folder. Only names and the first 2 KB of notes are read, on this machine. */
export default function OnboardingFolder({ scan, kept, onScan, onToggle }: OnboardingFolderProps) {
  const [folder, setFolder] = useState("");
  const [isScanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!folder.trim()) return;
    setScanning(true);
    setError(null);
    try {
      onScan(await postJson<FolderScan>("/api/settings", { action: "scan", folder: folder.trim() }));
    } catch (err: unknown) {
      setError(errorMessage(err));
    } finally {
      setScanning(false);
    }
  };

  return (
    <>
      <p className={styles.lede}>
        Point KODA at the folder where you keep your papers or notes, and it will guess your topics. It reads only file names
        and the first few lines of .md and .txt notes. Nothing leaves this computer and nothing is sent to an AI model.
      </p>
      <form className={styles.row} onSubmit={(e) => void submit(e)}>
        <label htmlFor="onb-folder" className="sr-only">Folder path</label>
        <input
          id="onb-folder"
          className="input"
          placeholder="Documents\Research"
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          disabled={isScanning}
          spellCheck={false}
        />
        <button type="submit" className="btn" disabled={isScanning || !folder.trim()}>
          {isScanning ? <span className="spinner" /> : "Look"}
        </button>
      </form>
      {error && <p className="error-line" role="alert">{error}</p>}
      {scan && (
        <div className={styles.found} role="status">
          <p>
            Found <strong>{scan.files}</strong> {scan.files === 1 ? "file" : "files"}
            {scan.topics.length > 0 ? " → topics. Untick anything that isn't you:" : ", but no clear topics in them."}
          </p>
          <div className={styles.chips}>
            {scan.topics.map((t) => (
              <button key={t} type="button" className="chip" aria-pressed={kept.includes(t)} onClick={() => onToggle(t)}>
                {kept.includes(t) ? "✓ " : ""}
                {t}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
