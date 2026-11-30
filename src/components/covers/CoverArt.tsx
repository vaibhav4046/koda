import type { CSSProperties, ReactNode } from "react";
import { buildCover, type CoverInput } from "@/lib/covers";
import styles from "./Cover.module.css";

interface CoverArtProps {
  input: CoverInput;
  /** Sizing classes from the caller (aspect, radius, layout). */
  className?: string;
  /** Optional real figure, shown as a small inset that rises on hover. */
  figure?: ReactNode;
  /** Motif only: the caller draws its own title over the art. */
  isArtOnly?: boolean;
}

/** A generative, deterministic cover: family motif, key number (or monogram), short title, source label. */
export default function CoverArt({
  input,
  className = "",
  figure,
  isArtOnly = false,
}: CoverArtProps) {
  const cover = buildCover(input);
  const { colors, hero } = cover;
  const vars = {
    "--cv-bg": colors.bg,
    "--cv-text": colors.text,
    "--cv-muted": colors.muted,
    "--cv-accent": colors.accent,
    "--cv-hot": colors.variant === "default" ? colors.accent : colors.text,
    "--cv-len": Math.max(hero.value.length, 3),
    backgroundColor: colors.bg,
  } as CSSProperties;

  return (
    <div
      className={`${styles.root} ${className}`}
      style={vars}
      data-family={cover.family}
      data-variant={colors.variant}
      aria-hidden="true"
    >
      <svg
        className={styles.art}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
        // Safe: buildCover emits only numbers and palette hex constants; no paper text reaches this string.
        dangerouslySetInnerHTML={{ __html: cover.svg }}
      />
      {!isArtOnly && (
        <span className={styles.type}>
          <span className={`mono ${styles.top}`}>{cover.familyLabel}</span>
          <span className={styles.bottom}>
            <span
              className={`${styles.hero} ${hero.isNumber ? styles.number : styles.monogram}`}
            >
              <span className={styles.heroValue}>{hero.value}</span>
              {hero.label && (
                <span className={`mono ${styles.heroLabel}`}>{hero.label}</span>
              )}
            </span>
            <span className={styles.title}>{cover.title}</span>
            {cover.micro && (
              <span className={`mono ${styles.micro}`}>{cover.micro}</span>
            )}
          </span>
        </span>
      )}
      {figure && <span className={styles.figure}>{figure}</span>}
    </div>
  );
}
