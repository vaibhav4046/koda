import styles from "./Grain.module.css";

/** Green grain backdrop for dark chapters: two blurred radial glows over black plus SVG noise. Fixed, decorative. */
export default function GrainBackdrop() {
  return <div className={styles.backdrop} aria-hidden="true" />;
}
