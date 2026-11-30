import DotMascot from "@/components/mascot/DotMascot";
import s from "./Landing.module.css";
import st from "./Story.module.css";

const SOURCES = ["arXiv", "HF Daily Papers", "OpenAlex"] as const;
const OUTPUTS = ["Obsidian notes", "Living wiki", "Reading brief"] as const;

const STEPS = [
  { title: "Sweep", body: "Each morning it fetches what is new from three open paper APIs. No scraping, and an offline snapshot if they are all down." },
  { title: "Screen", body: "An injection firewall checks every abstract. The curator ranks what is left against your taste and drops what you already hold." },
  { title: "File", body: "Keepers become linked notes in your vault, and the wiki of concepts grows with every run." },
  { title: "Brief and answer", body: "Your reading brief sits beside your deadlines. Questions are answered from your notes only, each sentence cited." },
] as const;

/** Many sources flow into one agent and out as three things you keep; numbered steps on the left. */
export default function HowItWorks() {
  return (
    <section id="how" className={s.section} aria-labelledby="how-title">
      <div className={`${s.split} ${st.reveal}`} data-reveal-root>
        <div>
          <h2 id="how-title" className={`display ${s.h2}`}>
            How it <em className={s.neon}>works</em>
          </h2>
          <p className={s.sectionLede}>
            KODA does the filing so you can do the thinking. It runs on a schedule, by itself, and everything it
            writes is a plain Markdown file you can open.
          </p>
          <ol className={s.steps}>
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className={s.stepNum} aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className={s.h3}>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.flow} aria-hidden="true">
          <svg className={s.flowLines} viewBox="0 0 300 120" preserveAspectRatio="none">
            {[20, 60, 100].map((y) => (
              <g key={y}>
                <path d={`M0 ${y} C 70 ${y}, 80 60, 150 60`} />
                <path d={`M150 60 C 220 60, 230 ${y}, 300 ${y}`} />
              </g>
            ))}
          </svg>
          <ul className={s.flowCol}>
            {SOURCES.map((src) => (
              <li key={src} className="chip">
                {src}
              </li>
            ))}
          </ul>
          <div className={s.flowHub}>
            <DotMascot size={150} density={26} />
          </div>
          <ul className={`${s.flowCol} ${s.flowOut}`}>
            {OUTPUTS.map((out) => (
              <li key={out} className="chip chip-glow">
                {out}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
