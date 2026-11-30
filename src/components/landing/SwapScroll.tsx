import s from "./Landing.module.css";
import st from "./Story.module.css";

const FEED = ["Next post could be anything", "No last card, so no natural stop", "Little of it stays with you"] as const;
const STACK = [
  { name: "Bounded", body: "One stack a day. It ends with “you’re caught up”." },
  { name: "Cited", body: "Every card is a real paper, with a link to the source." },
  { name: "Compounding", body: "What you like is filed into your own library and wiki." },
] as const;

/** Side-by-side: the endless feed loop vs KODA's daily stack. Honest framing, no invented numbers. */
export default function SwapScroll() {
  return (
    <section id="swap" className={s.section} aria-labelledby="swap-title">
      <div className={`${s.sectionHead} ${st.reveal}`} data-reveal-root>
        <h2 id="swap-title" className={`display ${s.h2}`}>
          Swap the <em className={s.neon}>scroll</em>
        </h2>
        <p className={s.sectionLede}>
          Feeds are hard to put down because of anticipation: the next post might be the good one, and sometimes it
          is. That variable reward keeps your thumb moving. KODA keeps the same quick loop of swipe, like and react,
          and changes two things: what is on the cards, and where the loop ends.
        </p>
      </div>

      <div className={`${st.swap} ${st.reveal}`} data-reveal-root>
        <article className={st.feedSide} aria-labelledby="swap-feed">
          <h3 id="swap-feed" className={st.sideTitle}>
            Endless feed
          </h3>
          <div className={st.feedMock} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={st.feedCard}>
                <span />
                <span />
              </span>
            ))}
          </div>
          <ul className={st.traits}>
            {FEED.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </article>

        <article className={st.stackSide} aria-labelledby="swap-stack">
          <h3 id="swap-stack" className={st.sideTitle}>
            KODA&apos;s daily stack
          </h3>
          <div className={st.stackMock} aria-hidden="true">
            <div className={st.stackCard}>
              <span className={`mono ${st.stackCount}`}>card 7 of 7</span>
              <span className={`serif ${st.stackHead}`}>A paper from your field, in three plain sentences</span>
              <span className={st.stackRow}>
                <span className="chip chip-leaf">cited</span>
                <span className={st.react}>♥ like</span>
                <span className={st.react}>✓ got it</span>
              </span>
            </div>
            <div className={st.caughtUp}>
              <span className="dot dot-live" /> You&apos;re caught up. See you tomorrow.
            </div>
          </div>
          <ul className={st.stackTraits}>
            {STACK.map((t) => (
              <li key={t.name}>
                <strong>{t.name}.</strong> {t.body}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
