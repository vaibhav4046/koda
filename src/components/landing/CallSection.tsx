import { AVATAR_IDS, AVATARS } from "@/lib/avatars";
import { APP_HREF } from "./links";
import s from "./Landing.module.css";

/**
 * Four chief-of-staff avatars as cards. The portrait is a placeholder slot (initial + animal)
 * until src/components/avatars/* lands; swap <AvatarSlot> for the real portrait there.
 */
export default function CallSection() {
  return (
    <section id="call" className={s.section} aria-labelledby="call-title">
      <div className={s.split}>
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
              <li key={id} className={s.avatarCard}>
                <AvatarSlot initial={a.name[0] ?? "?"} animal={a.animal} />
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

function AvatarSlot({ initial, animal }: { initial: string; animal: string }) {
  return (
    <span className={s.avatarSlot} aria-hidden="true" data-animal={animal}>
      <span className="display">{initial}</span>
      <span className={s.avatarAnimal}>{animal}</span>
    </span>
  );
}
