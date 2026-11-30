"use client";

import { useEffect } from "react";
import Icon from "./Icon";
import type { IconName } from "./Icon";
import styles from "./Call.module.css";

interface CallControlsProps {
  isMuted: boolean;
  isCamOn: boolean;
  isTyping: boolean;
  hasCaptions: boolean;
  canListen: boolean;
  /** Shortcuts are off while the avatar picker is open. */
  isEnabled: boolean;
  onToggleMute: () => void;
  onToggleCam: () => void;
  onToggleCaptions: () => void;
  onToggleTyping: () => void;
  onChangeAvatar: () => void;
  onEnd: () => void;
}

interface Ctl {
  icon: IconName;
  tip: string;
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
}

const isTypingTarget = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);

/** Video-call control bar: mic (M), camera, captions (C), type, change avatar, end (Esc). */
export default function CallControls(p: CallControlsProps) {
  const { isEnabled, canListen, onToggleMute, onToggleCaptions, onEnd } = p;

  useEffect(() => {
    if (!isEnabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onEnd();
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === "m" && canListen) onToggleMute();
      else if (k === "c") onToggleCaptions();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isEnabled, canListen, onToggleMute, onToggleCaptions, onEnd]);

  const ctls: Ctl[] = [
    { icon: p.isMuted ? "micOff" : "mic", tip: p.isMuted ? "Unmute (M)" : "Mute (M)", label: p.isMuted ? "Unmute microphone" : "Mute microphone",
      pressed: p.isMuted, disabled: !canListen, onClick: onToggleMute },
    { icon: p.isCamOn ? "cam" : "camOff", tip: p.isCamOn ? "Camera off" : "Camera on", label: p.isCamOn ? "Turn camera off" : "Turn camera on",
      pressed: !p.isCamOn, onClick: p.onToggleCam },
    { icon: "list", tip: p.hasCaptions ? "Hide captions (C)" : "Show captions (C)", label: "Captions", pressed: p.hasCaptions, onClick: onToggleCaptions },
    { icon: "studio", tip: "Type instead", label: "Type instead", pressed: p.isTyping, disabled: !canListen, onClick: p.onToggleTyping },
    { icon: "refresh", tip: "Change chief of staff", label: "Change chief of staff", onClick: p.onChangeAvatar },
    { icon: "phoneOff", tip: "End call (Esc)", label: "End call", danger: true, onClick: onEnd },
  ];

  return (
    <nav className={styles.controls} aria-label="Call controls">
      {ctls.map((c) => (
        <button key={c.label} type="button" className={`${styles.ctl} ${c.danger ? styles.end : ""}`} data-tip={c.tip}
          aria-label={c.label} aria-pressed={c.danger ? undefined : c.pressed} disabled={c.disabled} onClick={c.onClick}>
          <Icon name={c.icon} size={22} />
        </button>
      ))}
    </nav>
  );
}
