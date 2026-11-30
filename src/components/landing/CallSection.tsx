import { AVATAR_IDS, AVATARS } from "@/lib/avatars";
import DotMascot from "@/components/mascot/DotMascot";
import { APP_HREF } from "./links";
import c from "./Call.module.css";
import s from "./Landing.module.css";
import st from "./Story.module.css";

/**
 * Four chief-of-staff avatars as cards, each drawn as a dot-matrix animal whose eyes follow the cursor.
 * Hovering a card makes its character hop and say hi (visual only, nothing plays).
 */
export default function CallSection() {
  return (
    <section id="call" className={s.section} aria-labelledby="call-title">
      <div className={`${s.split} ${st.reveal}`} data-reveal-root>
        <div className={s.callIntro}>
          <h2 id="call-title" className={`display ${s.h2}`}>
            Call your <em className={s.neon}>chief of staff</em>
          </h2>
          <p className={s.sectionLede}>
            Pick a voice and talk it through. Your avatar waits for you to finish, stops if you talk over it, and
            still answers from your library. It works on a phone too.
          </p>
          <a className="btn btn-primary" href={APP_HREF}>
            Start a call
          </a>
        </div>
        <ul className={s.avatarGrid}>
          {AVATAR_IDS.map((id) => {
            const a = AVATARS[id];
            return (
              <li key={id} className={`${s.avatarCard} ${c.callCard}`} data-mascot-host>
                <span className={c.avatarStage}>
                  <DotMascot variant={id} size={84} density={24} label={`${a.name} the ${a.animal}`} />
                  <span className={c.hello} aria-hidden="true">
                    Hi, I&apos;m {a.name}
                  </span>
                </span>
                <div>
                  <h3 className={`display ${s.avatarName}`}>{a.name}</h3>
                  <p className={s.avatarTone}>{a.toneShort}</p>
                </div>
                <p className={`serif ${s.avatarSample}`}>&ldquo;{a.sample}&rdquo;</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

