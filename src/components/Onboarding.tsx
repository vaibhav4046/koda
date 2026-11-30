"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { FormEvent } from "react";
import { errorMessage, postJson } from "./api";
import AvatarPicker from "./avatars/AvatarPicker";
import OnboardingFolder from "./OnboardingFolder";
import { formatTime } from "./onboardingTypes";
import type { FolderScan, Settings, SettingsResponse } from "./onboardingTypes";
import styles from "./Onboarding.module.css";

interface OnboardingProps {
  initial: SettingsResponse;
  onDone: (settings: Settings) => void;
  onDismiss: () => void;
}

const STEPS = ["What do you study?", "Learn from your files?", "Keep your library up to date?"] as const;
const MAX_TOPICS = 12;

/** Three calm first-run steps: topics, an optional folder to learn from, and automatic vs manual daily sweeps. */
export default function Onboarding({ initial, onDone, onDismiss }: OnboardingProps) {
  const prev = initial.settings;
  const [step, setStep] = useState(0);
  const [options, setOptions] = useState<string[]>(() => [...new Set([...(prev.topics ?? []), ...initial.suggestedTopics])]);
  const [picked, setPicked] = useState<string[]>(prev.topics ?? []);
  const [extra, setExtra] = useState("");
  const [scan, setScan] = useState<FolderScan | null>(null);
  const [kept, setKept] = useState<string[]>([]);
  const [mode, setMode] = useState<"auto" | "manual">(prev.automation?.mode ?? "auto");
  const [time, setTime] = useState(prev.automation ? formatTime(prev.automation.hour, prev.automation.minute) : "07:30");
  const [isSaving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSettings, setSavedSettings] = useState<Settings | null>(null); // set => optional avatar step
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onDismiss();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDismiss]);

  const toggle = (list: string[], t: string) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]);
  const topics = [...new Set([...picked, ...kept])].slice(0, MAX_TOPICS);

  const addExtra = (e?: FormEvent) => {
    e?.preventDefault();
    const t = extra.trim().toLowerCase();
    if (t.length < 2) return;
    setOptions((o) => (o.includes(t) ? o : [t, ...o]));
    setPicked((p) => (p.includes(t) ? p : [...p, t]));
    setExtra("");
  };

  const onScan = (result: FolderScan) => {
    setScan(result);
    setKept(result.topics.slice(0, 6));
  };

  const save = async () => {
    const [hour, minute] = time.split(":").map(Number);
    setSaving(true);
    setError(null);
    try {
      const folder = scan && kept.length ? { path: scan.folder, files: scan.files } : undefined;
      const res = await postJson<{ settings: Settings }>("/api/settings", { action: "save", topics, folder, automation: { mode, hour, minute } });
      setSavedSettings(res.settings);
    } catch (err: unknown) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  const canNext = step !== 0 || picked.length > 0 || extra.trim().length > 1;

  const avatarStep = savedSettings && (
    <AvatarPicker closeLabel="Skip for now" onChosen={(avatar) => onDone({ ...savedSettings, avatar })} onClose={() => onDone(savedSettings)} />
  );

  // Portal to <body> so the fixed backdrop is not trapped inside a card that uses backdrop-filter.
  return createPortal(
    <div className={styles.backdrop}>
      {avatarStep ? (
        <div ref={dialogRef} className={`panel ${styles.sheet}`} role="dialog" aria-modal="true" aria-labelledby="avatar-picker-title" tabIndex={-1}>
          <span className="label">Optional · last step</span>
          {avatarStep}
        </div>
      ) : (
      <div ref={dialogRef} className={`panel ${styles.sheet}`} role="dialog" aria-modal="true" aria-labelledby="onb-title" tabIndex={-1}>
        <div className={styles.progress} aria-hidden="true">
          {STEPS.map((s, i) => <span key={s} className={i <= step ? styles.on : ""} />)}
        </div>
        <span className="label">Step {step + 1} of 3{step === 1 ? " · optional" : ""}</span>
        <h2 id="onb-title" className={styles.title}>{STEPS[step]}</h2>

        {step === 0 && (
          <>
            <p className={styles.lede}>Pick what you want KODA to read for you. These come from papers you already saved; add your own too.</p>
            <div className={styles.chips}>
              {options.map((t) => (
                <button key={t} type="button" className="chip" aria-pressed={picked.includes(t)} onClick={() => setPicked((p) => toggle(p, t))}>
                  {t}
                </button>
              ))}
            </div>
            <form className={styles.row} onSubmit={addExtra}>
              <label htmlFor="onb-topic" className="sr-only">Add a topic</label>
              <input id="onb-topic" className="input" placeholder="e.g. long context, protein folding" value={extra} onChange={(e) => setExtra(e.target.value)} />
              <button type="submit" className="btn" disabled={extra.trim().length < 2}>Add</button>
            </form>
          </>
        )}

        {step === 1 && <OnboardingFolder scan={scan} kept={kept} onScan={onScan} onToggle={(t) => setKept((k) => toggle(k, t))} />}

        {step === 2 && (
          <>
            <p className={styles.lede}>KODA can sweep new papers every morning and file the good ones into your library, or wait until you press Run.</p>
            <div className={styles.choices} role="radiogroup" aria-label="Library updates">
              <label className={styles.choice} data-checked={mode === "auto"}>
                <input type="radio" name="onb-mode" checked={mode === "auto"} onChange={() => setMode("auto")} />
                <span>
                  <strong>Automatic</strong>
                  <span className={styles.choiceText}>Every morning at</span>
                  <input type="time" className={`input ${styles.time}`} value={time} onChange={(e) => setTime(e.target.value || "07:30")} disabled={mode !== "auto"} aria-label="Daily sweep time" />
                  <span className={styles.choiceText}>for {topics.slice(0, 3).join(", ") || "your topics"}.</span>
                </span>
              </label>
              <label className={styles.choice} data-checked={mode === "manual"}>
                <input type="radio" name="onb-mode" checked={mode === "manual"} onChange={() => setMode("manual")} />
                <span>
                  <strong>Manual</strong>
                  <span className={styles.choiceText}>Only when you press Run. Nothing happens on its own.</span>
                </span>
              </label>
            </div>
            <p className={styles.note}>You can change this any time from Today. Every choice is written to the audit trail.</p>
          </>
        )}

        {error && <p className="error-line" role="alert">{error}</p>}
        <div className={styles.actions}>
          <button type="button" className="btn btn-ghost" onClick={step === 0 ? onDismiss : () => setStep(step - 1)}>
            {step === 0 ? "Not now" : "Back"}
          </button>
          {step === 1 && !scan && <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>Skip</button>}
          {step < 2 ? (
            <button type="button" className="btn btn-primary" disabled={!canNext} onClick={() => { if (step === 0 && extra.trim()) addExtra(); setStep(step + 1); }}>
              Next
            </button>
          ) : (
            <button type="button" className="btn btn-primary" disabled={isSaving || topics.length === 0} onClick={() => void save()}>
              {isSaving ? <span className="spinner" /> : mode === "auto" ? `Sweep daily at ${time}` : "Keep it manual"}
            </button>
          )}
        </div>
      </div>
      )}
    </div>,
    document.body,
  );
}
