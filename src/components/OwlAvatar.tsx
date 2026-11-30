"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { Mouth } from "./owlAudio";
import styles from "./Call.module.css";

export type OwlState = "listening" | "thinking" | "speaking" | "idle";

interface OwlAvatarProps {
  mouth: Mouth;
  state: OwlState;
}

const BLINK_MS = 140;

/** Random blink every 3-6s; skipped entirely under prefers-reduced-motion. */
function useBlink(): boolean {
  const [isClosed, setClosed] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(() => {
        setClosed(true);
        timer = window.setTimeout(() => {
          setClosed(false);
          schedule();
        }, BLINK_MS);
      }, 3000 + Math.random() * 3000);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);
  return isClosed;
}

function Eye({ cx, isClosed, gaze }: { cx: number; isClosed: boolean; gaze: { x: number; y: number } }) {
  return (
    <g>
      <circle cx={cx} cy={188} r={34} fill="var(--forest)" stroke="var(--forest-ink)" strokeWidth={2} />
      <circle cx={cx} cy={188} r={25} fill="none" stroke="var(--leaf-active)" strokeWidth={1.2} opacity={0.8} />
      <circle cx={cx} cy={188} r={17} fill="none" stroke="var(--leaf)" strokeWidth={1.4} opacity={0.75} />
      <g className={styles.pupil} style={{ transform: `translate(${gaze.x}px, ${gaze.y}px)` }}>
        <circle cx={cx} cy={188} r={7} fill="var(--leaf-pale)" />
        <circle cx={cx + 3} cy={185} r={2} fill="var(--leaf)" opacity={0.95} />
      </g>
      <path
        className={styles.lid}
        d={`M${cx - 36} 152 H${cx + 36} V224 H${cx - 36} Z`}
        fill="var(--leaf-pale)"
        style={{ transform: `scaleY(${isClosed ? 1 : 0})` }}
      />
    </g>
  );
}

/** Small random eye movements (saccades) every 1.2-3.5s; the eyes return to centre while thinking. */
function useSaccade(state: OwlState): { x: number; y: number } {
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number;
    const look = () => {
      const range = state === "thinking" ? 2 : 5;
      setGaze(state === "thinking" ? { x: 3, y: -4 } : { x: (Math.random() * 2 - 1) * range, y: (Math.random() * 2 - 1) * range * 0.6 });
      timer = window.setTimeout(look, 1200 + Math.random() * 2300);
    };
    look();
    return () => window.clearTimeout(timer);
  }, [state]);
  return gaze;
}

/** Original geometric owl: faceted head, sharp tufts, ring eyes, beak shaped by live mouth (open + round),
 *  saccades, blinks, and state-driven body language from Call.module.css. */
export default function OwlAvatar({ mouth, state }: OwlAvatarProps) {
  const isClosed = useBlink();
  const gaze = useSaccade(state);
  const open = Math.min(1, Math.max(0, mouth.open));
  const round = Math.min(1, Math.max(0, mouth.round));
  const ringScale = state === "speaking" ? 1 + open * 0.08 : 1;
  const rim = state === "speaking" ? 0.35 + open * 0.65 : 0;

  return (
    <div className={styles.owlWrap} data-state={state} style={{ "--rim": rim } as CSSProperties}>
      <div className={styles.ring} style={{ transform: `scale(${ringScale})` }} aria-hidden="true" />
      <div className={styles.ringOuter} aria-hidden="true" />
      <svg className={styles.owl} viewBox="0 0 400 420" role="img" aria-label={`KODA owl, ${state}`}>
        {/* body */}
        <polygon points="200,268 110,330 92,420 308,420 290,330" fill="var(--forest-ink)" />
        <polygon points="200,268 110,330 150,420 200,360" fill="var(--moss)" />
        <polygon points="200,268 290,330 250,420 200,360" fill="var(--surface)" />
        <g stroke="var(--leaf)" strokeWidth={1.4} fill="none" opacity={0.28}>
          <polyline points="168,344 184,356 200,344" />
          <polyline points="200,344 216,356 232,344" />
          <polyline points="184,372 200,384 216,372" />
        </g>

        <g className={styles.head}>
          {/* ear tufts */}
          <polygon points="112,128 128,36 170,112" fill="var(--moss)" />
          <polygon points="128,36 146,118 170,112" fill="var(--hairline)" opacity={0.85} />
          <polygon points="288,128 272,36 230,112" fill="var(--moss)" />
          <polygon points="272,36 254,118 230,112" fill="var(--hairline)" opacity={0.85} />

          {/* head */}
          <polygon points="200,96 290,112 322,180 300,258 200,292 100,258 78,180 110,112" fill="var(--raised)" stroke="var(--moss)" strokeWidth={1.5} />
          <polygon points="200,96 290,112 200,140" fill="var(--hairline)" />
          <polygon points="200,96 110,112 200,140" fill="var(--surface)" />
          <polygon points="322,180 300,258 268,236" fill="var(--surface)" />
          <polygon points="78,180 100,258 132,236" fill="var(--surface)" />

          {/* facial disc */}
          <polygon points="200,150 168,136 116,150 98,194 118,240 166,252 200,232" fill="var(--leaf-pale)" stroke="var(--leaf)" strokeOpacity={0.3} strokeWidth={1} />
          <polygon points="200,150 232,136 284,150 302,194 282,240 234,252 200,232" fill="var(--paper)" stroke="var(--leaf)" strokeOpacity={0.3} strokeWidth={1} />
          <polyline points="200,140 200,214" stroke="var(--olive)" strokeOpacity={0.35} strokeWidth={1} fill="none" />

          <Eye cx={150} isClosed={isClosed} gaze={gaze} />
          <Eye cx={250} isClosed={isClosed} gaze={gaze} />

          {/* beak: lower mandible + mouth gap drawn under the upper mandible */}
          {/* round vowels narrow and deepen the gap; spread vowels widen it */}
          <ellipse cx={200} cy={232} rx={11 - round * 4} ry={1 + open * (5 + round * 3)} fill="var(--forest)" opacity={Math.min(1, open * 1.6)} />
          <g style={{ transform: `translateY(${open * 11}px) scale(${1 - round * 0.18 + (1 - round) * open * 0.12}, ${1 + open * (0.25 + round * 0.2)})` }} className={styles.jaw}>
            <polygon points="189,232 200,262 211,232" fill="var(--forest-ink)" />
          </g>
          <polygon points="200,204 184,224 200,250 216,224" fill="var(--olive)" />
          <polygon points="200,204 184,224 200,250" fill="var(--sage)" />
        </g>
      </svg>
    </div>
  );
}
