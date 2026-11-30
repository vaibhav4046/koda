"use client";

import type { CSSProperties } from "react";
import type { AvatarId } from "@/lib/avatars";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import PlushAvatar from "./avatars/PlushAvatar";
import type { AvatarState } from "./avatars/useAvatarMotion";
import type { Mouth } from "./owlAudio";
import styles from "./Call.module.css";

export type OwlState = AvatarState;

interface OwlAvatarProps {
  mouth: Mouth;
  state: OwlState;
  avatar?: AvatarId;
}

/** The call stage: the chosen plush avatar inside the glow rings, with a rim light that follows speech loudness. */
export default function OwlAvatar({ mouth, state, avatar = DEFAULT_AVATAR }: OwlAvatarProps) {
  const open = Math.min(1, Math.max(0, mouth.open));
  const ringScale = state === "speaking" ? 1 + open * 0.08 : 1;
  const rim = state === "speaking" ? 0.35 + open * 0.65 : 0;

  return (
    <div className={styles.owlWrap} data-state={state} style={{ "--rim": rim } as CSSProperties}>
      <div className={styles.ring} style={{ transform: `scale(${ringScale})` }} aria-hidden="true" />
      <div className={styles.ringOuter} aria-hidden="true" />
      <PlushAvatar avatar={avatar} mouth={mouth} state={state} className={styles.owl} />
    </div>
  );
}
