import { Wordmark } from "./LandingNav";
import { APP_HREF, GITHUB_HREF, SECTIONS } from "./links";
import s from "./Landing.module.css";

/** Pale-leaf closing CTA band followed by the full forest footer. */
export default function Closing() {
  return (
    <>
      <section className={`paper ${s.closing}`} aria-labelledby="closing-title">
        <h2 id="closing-title" className={`display ${s.closingTitle}`}>
          Let it do the filing.
          <br />
          You do the thinking.
        </h2>
        <div className={s.ctaRow}>
          <a className="btn btn-inverse" href={APP_HREF}>
            Open KODA
          </a>
          <a className="btn" href={GITHUB_HREF}>
            Star on GitHub
          </a>
        </div>
      </section>

      <footer className={s.footer}>
        <div className={s.footerTop}>
          <div className={s.footerBrand}>
            <Wordmark />
            <p className="serif">An autonomous research &amp; study agent with an Obsidian memory.</p>
          </div>
          <nav aria-label="Footer" className={s.footerCols}>
            <div>
              <h2 className={s.footerHead}>Product</h2>
              <ul>
                {SECTIONS.map((sec) => (
                  <li key={sec.id}>
                    <a href={`#${sec.id}`}>{sec.label}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={s.footerHead}>Project</h2>
              <ul>
                <li>
                  <a href={GITHUB_HREF}>Source on GitHub</a>
                </li>
                <li>
                  <a href={APP_HREF}>Open the app</a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <p className={s.footerBottom}>
          <span>MIT License</span>
          <span>Built for Agentware 2026 · Research &amp; Study track</span>
        </p>
      </footer>
    </>
  );
}
