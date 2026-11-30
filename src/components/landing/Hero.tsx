import { APP_HREF, GITHUB_HREF } from "./links";
import WorkspacePreview from "./WorkspacePreview";
import s from "./Landing.module.css";

const ROTATING = ["reading brief", "living wiki", "cited answers"] as const;

/** Centered promise with a cycling neon word, lead + secondary capsules, then the workspace rendering. */
export default function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title">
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
        Every morning KODA sweeps arXiv, Hugging Face Daily Papers and OpenAlex, files what matters to you into
        your Obsidian vault, and writes the brief beside your deadlines. Ask anything: it answers only from your
        library, with a citation on every sentence.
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
