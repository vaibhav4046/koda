"use client";

import Icon from "./Icon";
import styles from "./Call.module.css";

interface CallControlsProps {
  isMuted: boolean;
  isCamOn: boolean;
  isTyping: boolean;
  canListen: boolean;
  onToggleMute: () => void;
  onToggleCam: () => void;
  onToggleTyping: () => void;
  onEnd: () => void;
}

/** FaceTime-style minimal control bar: mic, camera, type instead, end call. */
export default function CallControls({ isMuted, isCamOn, isTyping, canListen, onToggleMute, onToggleCam, onToggleTyping, onEnd }: CallControlsProps) {
  return (
    <nav className={styles.controls} aria-label="Call controls">
      <button type="button" className={styles.ctl} aria-pressed={isMuted} aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
        onClick={onToggleMute} disabled={!canListen}>
        <Icon name={isMuted ? "micOff" : "mic"} size={20} />
      </button>
      <button type="button" className={styles.ctl} aria-pressed={!isCamOn} aria-label={isCamOn ? "Turn camera off" : "Turn camera on"}
        onClick={onToggleCam}>
        <Icon name={isCamOn ? "cam" : "camOff"} size={20} />
      </button>
      <button type="button" className={styles.ctl} aria-pressed={isTyping} aria-label="Type instead" onClick={onToggleTyping} disabled={!canListen}>
        <Icon name="studio" size={20} />
      </button>
      <button type="button" className={`${styles.ctl} ${styles.end}`} aria-label="End call" onClick={onEnd}>
        <Icon name="phoneOff" size={20} />
      </button>
    </nav>
  );
}
