import { APP_HREF, GITHUB_HREF, SECTIONS } from "./links";
import s from "./Landing.module.css";

export function Wordmark() {
  return (
    <a href="#top" className={s.wordmark} aria-label="KODA home">
      <span className={s.wordmarkDot} aria-hidden="true" />
      KODA
    </a>
  );
}

/** Sticky glass capsule: wordmark, section links, GitHub + lead "Open KODA". Mobile menu is a native <details>. */
export default function LandingNav() {
  return (
    <header className={s.navWrap}>
      <nav className={s.nav} aria-label="Main">
        <Wordmark />
        <ul className={s.navLinks}>
          {SECTIONS.map((sec) => (
            <li key={sec.id}>
              <a href={`#${sec.id}`}>{sec.label}</a>
            </li>
          ))}
        </ul>
        <div className={s.navActions}>
          <a className={`btn btn-ghost btn-sm ${s.navGithub}`} href={GITHUB_HREF}>
            GitHub
          </a>
          <a className="btn btn-primary btn-sm" href={APP_HREF}>
            Open KODA
          </a>
          <details className={s.menu}>
            <summary className="btn btn-sm" aria-label="Menu">
              Menu
            </summary>
            <ul className={s.menuList}>
              {SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`}>{sec.label}</a>
                </li>
              ))}
              <li>
                <a href={GITHUB_HREF}>GitHub</a>
              </li>
            </ul>
          </details>
        </div>
      </nav>
    </header>
  );
}
