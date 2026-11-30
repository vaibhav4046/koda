"use client";

import { useState } from "react";
import { AVATAR_IDS, AVATARS } from "@/lib/avatars";
import type { AvatarId } from "@/lib/avatars";
import { errorMessage, postJson } from "../api";
import { useOwlVoice } from "../useOwlVoice";
import PlushAvatar from "./PlushAvatar";
import styles from "./AvatarPicker.module.css";

interface AvatarPickerProps {
  current?: AvatarId;
  /** Called after the choice is saved to /api/settings (and audited there). */
  onChosen: (id: AvatarId) => void;
  onClose?: () => void;
  closeLabel?: string;
  /** "sheet" floats the picker over the call stage. */
  variant?: "inline" | "sheet";
}

const CLOSED = { open: 0, round: 0 };

/** "Choose your chief of staff": four plush avatars, each with a voiced preview, saved with "Use this one". */
export default function AvatarPicker({ current, onChosen, onClose, closeLabel = "Close", variant = "inline" }: AvatarPickerProps) {
  const voice = useOwlVoice();
  const [previewing, setPreviewing] = useState<AvatarId | null>(null);
  const [saving, setSaving] = useState<AvatarId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const preview = async (id: AvatarId) => {
    voice.unlock();
    setPreviewing(id);
    await voice.speak(AVATARS[id].sample, id);
    setPreviewing((p) => (p === id ? null : p));
  };

  const choose = async (id: AvatarId) => {
    voice.stop();
    setSaving(id);
    setError(null);
    try {
      await postJson("/api/settings", { action: "avatar", avatar: id });
      onChosen(id);
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setSaving(null);
    }
  };

  return (
    <section className={`${styles.picker} ${variant === "sheet" ? styles.sheet : ""}`} aria-labelledby="avatar-picker-title">
      <header className={styles.head}>
        <h2 id="avatar-picker-title" className={styles.title}>Choose your chief of staff</h2>
        <p className={styles.lede}>Each one explains things in their own style. Preview a voice before you switch.</p>
      </header>
      <ul className={styles.grid}>
        {AVATAR_IDS.map((id) => {
          const a = AVATARS[id];
          const isLive = previewing === id;
          const isCurrent = current === id;
          return (
            <li key={id} className={styles.card} data-current={isCurrent} data-live={isLive}>
              <div className={styles.art}>
                <PlushAvatar avatar={id} mouth={isLive ? voice.mouth : CLOSED} state={isLive && voice.isSpeaking ? "speaking" : "listening"} />
              </div>
              <div className={styles.meta}>
                <h3 className={styles.name}>
                  {a.name}
                  {isCurrent && <span className={`chip ${styles.badge}`}>Current</span>}
                </h3>
                <p className={styles.tone}>{a.toneShort}</p>
                <p className={styles.outfit}>{a.outfit}</p>
                <p className={styles.voice}>{a.gender === "male" ? "Male" : "Female"} voice · {a.voiceName}</p>
              </div>
              <div className={styles.actions}>
                <button type="button" className="btn btn-ghost" onClick={() => (isLive ? voice.stop() : void preview(id))} aria-label={`${isLive ? "Stop" : "Preview"} ${a.name}`}>
                  {isLive ? "Stop" : "Preview"}
                </button>
                <button type="button" className="btn btn-primary" disabled={saving !== null || isCurrent} onClick={() => void choose(id)}>
                  {saving === id ? <span className="spinner" /> : isCurrent ? "In use" : "Use this one"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {error && <p className="error-line" role="alert">{error}</p>}
      {onClose && (
        <div className={styles.footer}>
          <button type="button" className="btn btn-ghost" onClick={() => { voice.stop(); onClose(); }}>{closeLabel}</button>
        </div>
      )}
    </section>
  );
}
