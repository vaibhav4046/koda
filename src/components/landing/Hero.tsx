import DotMascot from "@/components/mascot/DotMascot";
import { APP_HREF, GITHUB_HREF } from "./links";
import WorkspacePreview from "./WorkspacePreview";
import s from "./Landing.module.css";
import st from "./Story.module.css";

const ROTATING = ["reading brief", "living wiki", "cited answers"] as const;

/** Dot-matrix KODA watching the cursor, the promise with a cycling word, the scroll-swap pitch, CTAs, workspace. */
export default function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={st.heroMascot}>
        <DotMascot size={210} density={32} label="KODA, a little sprout drawn in dots, watching your cursor" />
      </div>
      <p className={`serif ${s.kicker}`}>An autonomous research &amp; study agent</p>
      <h1 id="hero-title" className={`display ${s.heroTitle}`}>
        Wake up to your
        <span className="sr-only"> {ROTATING[0]}</span>
        <span className={s.rotator} aria-hidden="true">
          {ROTATING.map((word) => (
            <span key={word} className={s.rotatorWord}>
              {word}
            </span>
          ))}
        </span>
      </h1>
      <p className={s.heroLede}>
        Feeds keep you scrolling on anticipation: the next card might be the good one. KODA keeps that quick loop
        of swipe, like and react, but every card teaches you something from papers in your field, the day&apos;s
        stack ends with &ldquo;you&apos;re caught up&rdquo;, and what you like is filed into your own library and
        wiki. Ask it anything and it answers only from that library, with a citation on every sentence.
      </p>
      <div className={s.ctaRow}>
        <a className="btn btn-primary" href={APP_HREF}>
          Open KODA
        </a>
        <a className="btn" href={GITHUB_HREF}>
          Run it locally
        </a>
      </div>
      <p className={s.heroNote}>Free to run. Works on Groq&apos;s free tier, or with no key at all.</p>
      <WorkspacePreview />
    </section>
  );
}
