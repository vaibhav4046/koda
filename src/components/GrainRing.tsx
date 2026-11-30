import { useId } from "react";
import styles from "./Grain.module.css";

/** Decorative grainy torus: pale olive body, off-center black cavity, forest shadow, monochrome grain. */
export default function GrainRing({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`${styles.ring} ${className}`} viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-body`} cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor="#f2f5eb" />
          <stop offset="38%" stopColor="#b7bda5" />
          <stop offset="72%" stopColor="#7e8371" />
          <stop offset="100%" stopColor="#273f2b" />
        </radialGradient>
        <radialGradient id={`${id}-cavity`} cx="58%" cy="60%" r="60%">
          <stop offset="0%" stopColor="#000" />
          <stop offset="62%" stopColor="#000" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#122314" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#122314" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.9" />
          </feComponentTransfer>
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <ellipse cx="320" cy="470" rx="240" ry="70" fill={`url(#${id}-shade)`} />
      <circle cx="300" cy="300" r="250" fill={`url(#${id}-body)`} />
      <ellipse cx="322" cy="326" rx="128" ry="118" fill={`url(#${id}-cavity)`} />
      <circle cx="300" cy="300" r="250" fill="#000" filter={`url(#${id}-grain)`} opacity="0.3" />
    </svg>
  );
}
