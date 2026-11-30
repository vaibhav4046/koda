"use client";

import type { CSSProperties } from "react";
import type { AvatarProfile } from "@/lib/avatars";
import type { OwlState } from "./OwlAvatar";
import styles from "./Call.module.css";

const STATE_LABEL: Record<OwlState, string> = { listening: "Listening", thinking: "Thinking", speaking: "Speaking", idle: "Muted" };
const BARS = [0.55, 0.85, 1, 0.7, 0.45];

interface CallHeaderProps {
  who: AvatarProfile;
  state: OwlState;
  /** 0..1 speech loudness; drives the waveform while speaking. */
  level: number;
  isTextMode: boolean;
  elapsed: number;
}

function formatElapsed(sec: number): string {
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}

/** Top-left identity (name + tone chip), a quiet live waveform for the call state, and the timer. */
export default function CallHeader({ who, state, level, isTextMode, elapsed }: CallHeaderProps) {
  const label = isTextMode && state === "idle" ? "Text mode" : STATE_LABEL[state];
  return (
    <header className={styles.header}>
      <div className={styles.identity}>
        <span className={styles.callName}>{who.name}</span>
        <span className={styles.toneChip}>{who.toneShort}</span>
      </div>
      <span className={styles.stateWave} data-state={state} aria-live="polite" role="status">
        <span className={styles.bars} aria-hidden="true">
          {BARS.map((b, i) => (
            <span key={i} style={{ "--h": state === "speaking" ? Math.max(0.2, level * b) : b * 0.5, "--i": i } as CSSProperties} />
          ))}
        </span>
        <span className={styles.stateLabel}>{label}</span>
      </span>
      <span className={`mono ${styles.timer}`} aria-label="Call duration">{formatElapsed(elapsed)}</span>
    </header>
  );
}
