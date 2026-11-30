/** Shared tailoring for the plush rig: torso jacket, shirt V, lapels and sleeves with paws. */
import type { ReactNode } from "react";

export type Paint = (key: string) => string;

const TORSO = "M84 440 C84 338 122 262 200 258 C278 262 316 338 316 440 Z";
const SLEEVE = "M108 316 C82 344 72 398 84 428 C94 444 122 442 128 426 C124 392 128 360 140 334 Z";
const LAPEL = "M170 264 L146 296 L160 304 L200 360 L184 300 Z";
const MIRROR = "translate(400 0) scale(-1 1)";

interface JacketProps {
  paint: Paint;
  /** Opening between the lapels: narrow V for blazers, deep for a trench. */
  vDepth?: number;
  /** Drawn on the shirt, under the lapels (tie, vest, blouse ruffle). */
  under?: ReactNode;
  /** Drawn over the jacket (buttons, pocket square, belt, pin). */
  over?: ReactNode;
  /** Drawn on top of everything, e.g. a notebook held in a paw. */
  held?: ReactNode;
}

/** Torso + sleeves in "cloth", shirt in "shirt", lapels in "lapel", paws in "fur". */
export function Jacket({ paint, vDepth = 352, under, over, held }: JacketProps) {
  return (
    <g>
      <path d={TORSO} fill={paint("cloth")} />
      <path d={`M166 262 L200 ${vDepth} L234 262 Q200 270 166 262 Z`} fill={paint("shirt")} />
      {under}
      <path d={LAPEL} fill={paint("lapel")} />
      <path d={LAPEL} fill={paint("lapel")} transform={MIRROR} />
      <path d="M200 360 L200 440" stroke="rgba(0,0,0,0.18)" strokeWidth={1.5} />
      {over}
      <Sleeve paint={paint} />
      <g transform={MIRROR}>
        <Sleeve paint={paint} />
      </g>
      {held}
    </g>
  );
}

function Sleeve({ paint }: { paint: Paint }) {
  return (
    <g>
      <path d={SLEEVE} fill={paint("cloth")} />
      <path d="M86 418 Q106 428 128 420" stroke="rgba(0,0,0,0.2)" strokeWidth={2} fill="none" />
      <ellipse cx={104} cy={432} rx={19} ry={14} fill={paint("fur")} />
    </g>
  );
}

export function Buttons({ points, fill }: { points: [number, number][]; fill: string }) {
  return (
    <g>
      {points.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={5.5} fill={fill} />
          <circle cx={x - 1.5} cy={y - 1.5} r={1.6} fill="rgba(255,255,255,0.55)" />
        </g>
      ))}
    </g>
  );
}

export const mirror = MIRROR;
