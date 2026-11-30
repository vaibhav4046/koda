import { VISEME_SHAPE } from "@/lib/visemes";
import type { VisemeShape } from "@/lib/visemes";
import type { Mouth } from "../owlAudio";

interface PlushMouthProps {
  mouth: Mouth;
  y: number;
  uid: string;
  ink: string;
}

const CLOSED_BELOW = 0.06;

/** Viseme shape when timing is known; otherwise derive width/rounding from the analyser's round estimate. */
function shapeOf(mouth: Mouth): VisemeShape {
  if (mouth.viseme) return VISEME_SHAPE[mouth.viseme];
  const round = Math.min(1, Math.max(0, mouth.round));
  return { open: mouth.open, wide: 1 - round * 0.8, round, teeth: round < 0.5 };
}

/**
 * One mouth for all four avatars: a closed smile at rest, pressed lips for M/B/P, otherwise an opening whose
 * width follows the lip shape (wide for "ee", small and round for "oo") with teeth and tongue hints.
 */
export default function PlushMouth({ mouth, y, uid, ink }: PlushMouthProps) {
  const shape = shapeOf(mouth);
  const open = Math.min(1, Math.max(0, mouth.open));
  const rx = 4.5 + shape.wide * 8;
  if (open < CLOSED_BELOW) {
    const pressed = mouth.viseme === "MBP";
    const half = pressed ? rx * 0.85 : rx * 0.9;
    return (
      <path
        d={`M${200 - half} ${y} Q200 ${y + (pressed ? 2.5 : 5)} ${200 + half} ${y}`}
        fill="none"
        stroke={ink}
        strokeWidth={pressed ? 3.4 : 2.6}
        strokeLinecap="round"
      />
    );
  }
  const ry = 1.6 + open * 10 + shape.round * 1.5;
  const top = y - ry * 0.55;
  const clipId = `${uid}-mouth`;
  return (
    <g>
      <clipPath id={clipId}>
        <ellipse cx={200} cy={y} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={200} cy={y} rx={rx} ry={ry} fill="#3b1a1f" />
      <g clipPath={`url(#${clipId})`}>
        {shape.teeth && <rect x={200 - rx} y={top - ry} width={rx * 2} height={ry * 0.75} rx={2} fill="#fbf6ee" />}
        {(shape.tongue || open > 0.35) && (
          <ellipse cx={200} cy={shape.tongue ? top + 1 : y + ry * 0.75} rx={rx * 0.6} ry={Math.max(2, ry * 0.45)} fill="#d9707a" />
        )}
      </g>
      <ellipse cx={200} cy={y} rx={rx} ry={ry} fill="none" stroke={ink} strokeWidth={1.6} opacity={0.65} />
    </g>
  );
}
