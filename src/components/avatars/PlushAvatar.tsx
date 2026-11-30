"use client";

import { memo, useId } from "react";
import type { AvatarId } from "@/lib/avatars";
import { AVATARS } from "@/lib/avatars";
import type { Mouth } from "../owlAudio";
import { CHARACTERS } from "./characters";
import PlushMouth from "./PlushMouth";
import { useBlink, useSaccade } from "./useAvatarMotion";
import type { AvatarState } from "./useAvatarMotion";
import styles from "./Avatar.module.css";

interface PlushAvatarProps {
  avatar: AvatarId;
  mouth: Mouth;
  state: AvatarState;
  className?: string;
}

const INK = "#24170f";

/** Mixes a #rrggbb colour toward white (amount > 0) or black (amount < 0). */
function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const mix = (i: number) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - Math.abs(amount)) + target * Math.abs(amount));
  return `rgb(${mix(1)}, ${mix(3)}, ${mix(5)})`;
}

/** Felt: fibrous noise shades the fill, and a small displacement fuzzes the silhouette. */
function Defs({ uid, palette }: { uid: string; palette: Record<string, string> }) {
  return (
    <defs>
      <filter id={`${uid}-felt`} x="-6%" y="-6%" width="112%" height="112%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale={4} xChannelSelector="R" yChannelSelector="G" result="fuzzy" />
        <feColorMatrix in="noise" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="grain" />
        <feComposite in="grain" in2="fuzzy" operator="arithmetic" k1={0.55} k2={0} k3={0.74} k4={0} result="textured" />
        <feComposite in="textured" in2="fuzzy" operator="in" />
      </filter>
      <filter id={`${uid}-soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={5} />
      </filter>
      {Object.entries(palette).map(([key, hex]) => (
        <radialGradient key={key} id={`${uid}-${key}`} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor={shade(hex, 0.2)} />
          <stop offset="55%" stopColor={hex} />
          <stop offset="100%" stopColor={shade(hex, -0.28)} />
        </radialGradient>
      ))}
    </defs>
  );
}

function Eye({ cx, isClosed, gaze }: { cx: number; isClosed: boolean; gaze: { x: number; y: number } }) {
  return (
    <g className={styles.eye} style={{ transform: `translate(${gaze.x}px, ${gaze.y}px) scaleY(${isClosed ? 0.1 : 1})` }}>
      <ellipse cx={cx} cy={174} rx={9} ry={11} fill={INK} />
      <circle cx={cx + 3} cy={169} r={3} fill="#fff" opacity={0.9} />
    </g>
  );
}

const VIEWBOX = "0 -60 400 500";

/** Static felt layers are memoised: their filters rasterise once, then only CSS transforms move them. */
const BodyLayer = memo(function BodyLayer({ avatar, uid }: { avatar: AvatarId; uid: string }) {
  const ch = CHARACTERS[avatar];
  const paint = (key: string) => `url(#${uid}-${key})`;
  return (
    <svg className={`${styles.layer} ${styles.body}`} viewBox={VIEWBOX} aria-hidden="true">
      <Defs uid={uid} palette={ch.palette} />
      <ellipse cx={200} cy={436} rx={140} ry={12} fill="#000" opacity={0.35} filter={`url(#${uid}-soft)`} />
      <g filter={`url(#${uid}-felt)`}>{ch.outfit(paint)}</g>
      <ellipse cx={200} cy={268} rx={70} ry={14} fill="#000" opacity={0.22} filter={`url(#${uid}-soft)`} />
    </svg>
  );
});

const HeadUnder = memo(function HeadUnder({ avatar, uid }: { avatar: AvatarId; uid: string }) {
  const ch = CHARACTERS[avatar];
  const paint = (key: string) => `url(#${uid}-${key})`;
  return (
    <svg className={styles.layer} viewBox={VIEWBOX} aria-hidden="true">
      <g filter={`url(#${uid}-felt)`}>
        {ch.ears(paint)}
        <ellipse cx={200} cy={170} rx={114} ry={104} fill={paint("fur")} />
        {ch.face(paint)}
      </g>
      <ellipse cx={168} cy={102} rx={54} ry={20} fill="#fff" opacity={0.1} filter={`url(#${uid}-soft)`} />
      <ellipse cx={136} cy={208} rx={17} ry={10} fill="#f0868a" opacity={0.5} filter={`url(#${uid}-soft)`} />
      <ellipse cx={264} cy={208} rx={17} ry={10} fill="#f0868a" opacity={0.5} filter={`url(#${uid}-soft)`} />
    </svg>
  );
});

const HeadOver = memo(function HeadOver({ avatar, uid }: { avatar: AvatarId; uid: string }) {
  const ch = CHARACTERS[avatar];
  const paint = (key: string) => `url(#${uid}-${key})`;
  return (
    <svg className={styles.layer} viewBox={VIEWBOX} aria-hidden="true">
      {ch.nose(paint)}
      {ch.over?.(paint)}
    </svg>
  );
});

/**
 * Shared plush rig for all four avatars: felt-textured body, outfit and head, dot eyes with blinks and
 * saccades, rosy cheeks, and a viseme-driven mouth. Static felt art and the live face sit on separate
 * composited layers, so a moving mouth never re-runs the felt filters. Breathing and the head's
 * nod/lean come from Avatar.module.css.
 */
export default function PlushAvatar({ avatar, mouth, state, className }: PlushAvatarProps) {
  const uid = `${useId().replace(/:/g, "")}${avatar}`;
  const ch = CHARACTERS[avatar];
  const isClosed = useBlink();
  const gaze = useSaccade(state);
  const bob = state === "speaking" ? Math.min(1, mouth.open) * -1.2 : 0;

  return (
    <div className={`${styles.root} ${className ?? ""}`} role="img" aria-label={`${AVATARS[avatar].name}, ${state}`} data-state={state}>
      <BodyLayer avatar={avatar} uid={uid} />
      <div className={styles.head}>
        <div className={styles.bob} style={{ transform: `translateY(${bob}%)` }}>
          <HeadUnder avatar={avatar} uid={uid} />
          <svg className={`${styles.layer} ${styles.live}`} viewBox={VIEWBOX} aria-hidden="true">
            <Eye cx={160} isClosed={isClosed} gaze={gaze} />
            <Eye cx={240} isClosed={isClosed} gaze={gaze} />
            <PlushMouth mouth={mouth} y={ch.mouthY} uid={uid} ink={INK} />
          </svg>
          <HeadOver avatar={avatar} uid={uid} />
        </div>
      </div>
    </div>
  );
}
