/**
 * The four original plush characters. Each supplies a palette (shaded into felt gradients by the rig),
 * species features (ears, face, nose), an outfit on the shared Jacket, and accessories drawn over the face.
 */
import type { ReactNode } from "react";
import type { AvatarId } from "@/lib/avatars";
import { Buttons, Jacket, mirror } from "./outfit";
import type { Paint } from "./outfit";

export interface Character {
  palette: Record<string, string>;
  ears: (paint: Paint) => ReactNode;
  face: (paint: Paint) => ReactNode;
  nose: (paint: Paint) => ReactNode;
  outfit: (paint: Paint) => ReactNode;
  over?: (paint: Paint) => ReactNode;
  mouthY: number;
}

const GOLD = "#d6b25e";

const otto: Character = {
  palette: { fur: "#9b7a5c", disc: "#efe2cc", beak: "#e2a548", cloth: "#22304f", lapel: "#2a3a5f", shirt: "#f4efe6", square: "#f7f3ea" },
  ears: (paint) => (
    <g>
      <path d="M108 120 Q80 78 86 40 Q118 66 158 96 Z" fill={paint("fur")} />
      <path d="M108 120 Q80 78 86 40 Q118 66 158 96 Z" fill={paint("fur")} transform={mirror} />
    </g>
  ),
  face: (paint) => (
    <g>
      <ellipse cx={160} cy={178} rx={54} ry={52} fill={paint("disc")} />
      <ellipse cx={240} cy={178} rx={54} ry={52} fill={paint("disc")} />
    </g>
  ),
  nose: (paint) => <path d="M188 192 Q200 186 212 192 Q207 208 200 214 Q193 208 188 192 Z" fill={paint("beak")} />,
  outfit: (paint) => (
    <Jacket
      paint={paint}
      vDepth={330}
      over={
        <g>
          <path d="M126 318 l10 -14 l6 10 l8 -12 l6 14 Z" fill={paint("square")} />
          <path d="M122 318 h40" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
          <Buttons fill={GOLD} points={[[178, 366], [222, 366], [178, 392], [222, 392], [178, 418], [222, 418]]} />
        </g>
      }
    />
  ),
  over: () => (
    <g fill="rgba(255,255,255,0.1)" strokeWidth={6}>
      <circle cx={160} cy={174} r={30} stroke="#6b3f1f" />
      <circle cx={240} cy={174} r={30} stroke="#6b3f1f" />
      <circle cx={160} cy={174} r={30} stroke="#c58a46" strokeDasharray="7 11" fill="none" />
      <circle cx={240} cy={174} r={30} stroke="#c58a46" strokeDasharray="5 13" fill="none" />
      <path d="M190 170 Q200 162 210 170" stroke="#6b3f1f" fill="none" />
    </g>
  ),
  mouthY: 226,
};

const bruno: Character = {
  palette: { fur: "#8b5a3c", inner: "#c99a77", muzzle: "#e8d0b0", nose: "#3a2620", cloth: "#3b3e44", lapel: "#45484f", shirt: "#f2f0ea", vest: "#2f3237", tie: "#7c2f3b" },
  ears: (paint) => (
    <g>
      <circle cx={118} cy={92} r={36} fill={paint("fur")} />
      <circle cx={118} cy={92} r={19} fill={paint("inner")} />
      <circle cx={282} cy={92} r={36} fill={paint("fur")} />
      <circle cx={282} cy={92} r={19} fill={paint("inner")} />
    </g>
  ),
  face: (paint) => <ellipse cx={200} cy={214} rx={52} ry={40} fill={paint("muzzle")} />,
  nose: (paint) => <path d="M186 194 Q200 186 214 194 Q210 206 200 210 Q190 206 186 194 Z" fill={paint("nose")} />,
  outfit: (paint) => (
    <Jacket
      paint={paint}
      vDepth={372}
      under={
        <g>
          <path d="M176 268 L200 340 L224 268 L236 268 L232 400 L168 400 L164 268 Z" fill={paint("vest")} />
          <path d="M194 266 L206 266 L210 280 L204 336 L200 344 L196 336 L190 280 Z" fill={paint("tie")} />
          <Buttons fill="#55585f" points={[[200, 356], [200, 378]]} />
        </g>
      }
      over={
        <g>
          <circle cx={152} cy={300} r={5} fill={GOLD} />
          <circle cx={152} cy={300} r={2.2} fill="#68ef3f" />
        </g>
      }
    />
  ),
  mouthY: 228,
};

const vera: Character = {
  palette: { fur: "#d9773a", inner: "#f3e4cf", tip: "#3a2a22", muzzle: "#f6ecdf", nose: "#2e211b", cloth: "#c49a6a", lapel: "#b88c5c", shirt: "#f3eadb", book: "#2f4a36" },
  ears: (paint) => (
    <g>
      <path d="M104 124 L114 26 Q150 52 178 94 Z" fill={paint("fur")} />
      <path d="M118 108 L122 52 Q144 68 160 96 Z" fill={paint("inner")} />
      <path d="M114 26 L118 50 Q128 46 136 42 Z" fill={paint("tip")} />
      <g transform={mirror}>
        <path d="M104 124 L114 26 Q150 52 178 94 Z" fill={paint("fur")} />
        <path d="M118 108 L122 52 Q144 68 160 96 Z" fill={paint("inner")} />
        <path d="M114 26 L118 50 Q128 46 136 42 Z" fill={paint("tip")} />
      </g>
    </g>
  ),
  face: (paint) => (
    <path d="M90 190 Q118 252 200 264 Q282 252 310 190 Q272 210 238 202 Q214 196 200 214 Q186 196 162 202 Q128 210 90 190 Z" fill={paint("muzzle")} />
  ),
  nose: (paint) => <ellipse cx={200} cy={204} rx={11} ry={8} fill={paint("nose")} />,
  outfit: (paint) => (
    <Jacket
      paint={paint}
      vDepth={340}
      under={<path d="M186 264 Q200 286 214 264 Q208 300 200 318 Q192 300 186 264 Z" fill="rgba(0,0,0,0.06)" />}
      over={
        <g>
          <path d="M100 392 Q200 404 300 392 L302 410 Q200 422 98 410 Z" fill={paint("lapel")} />
          <rect x={186} y={392} width={28} height={20} rx={3} fill="none" stroke="#6a4a2a" strokeWidth={3} />
          <Buttons fill="#5a3e24" points={[[174, 362], [226, 362]]} />
        </g>
      }
      held={
        <g transform="rotate(-8 290 400)">
          <rect x={268} y={352} width={52} height={70} rx={4} fill={paint("book")} />
          <rect x={272} y={356} width={4} height={62} fill="rgba(255,255,255,0.25)" />
          <ellipse cx={294} cy={420} rx={18} ry={13} fill={paint("fur")} />
        </g>
      }
    />
  ),
  mouthY: 228,
};

const nia: Character = {
  palette: { fur: "#e4d8ca", inner: "#eab3ad", muzzle: "#f8f1e8", nose: "#d98b8f", cloth: "#2f6a45", lapel: "#367a50", shirt: "#f5efe3", band: "#2b2f2c" },
  ears: (paint) => (
    <g>
      <ellipse cx={156} cy={30} rx={27} ry={82} fill={paint("fur")} transform="rotate(-10 156 30)" />
      <ellipse cx={156} cy={36} rx={14} ry={62} fill={paint("inner")} transform="rotate(-10 156 36)" />
      <ellipse cx={246} cy={34} rx={27} ry={80} fill={paint("fur")} transform="rotate(14 246 34)" />
      <ellipse cx={246} cy={40} rx={14} ry={60} fill={paint("inner")} transform="rotate(14 246 40)" />
    </g>
  ),
  face: (paint) => (
    <g>
      <ellipse cx={187} cy={214} rx={18} ry={14} fill={paint("muzzle")} />
      <ellipse cx={213} cy={214} rx={18} ry={14} fill={paint("muzzle")} />
    </g>
  ),
  nose: (paint) => <path d="M193 200 Q200 196 207 200 Q204 207 200 209 Q196 207 193 200 Z" fill={paint("nose")} />,
  outfit: (paint) => (
    <Jacket paint={paint} vDepth={346} over={<Buttons fill="#1f3a28" points={[[200, 380]]} />} />
  ),
  over: (paint) => (
    <g>
      <circle cx={92} cy={212} r={6} fill="#fbf7ef" />
      <circle cx={90} cy={210} r={2} fill="#ffffff" />
      <path d="M96 168 Q98 66 200 62 Q302 66 304 168" fill="none" stroke={paint("band")} strokeWidth={7} strokeLinecap="round" />
      <rect x={294} y={156} width={26} height={44} rx={12} fill={paint("band")} />
      <path d="M300 196 Q284 236 232 232" fill="none" stroke={paint("band")} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={228} cy={232} rx={7} ry={5} fill={paint("band")} />
    </g>
  ),
  mouthY: 228,
};

export const CHARACTERS: Record<AvatarId, Character> = { otto, bruno, vera, nia };
