import s from "./Landing.module.css";

const LIBRARY = [
  { slug: "lost-in-the-middle", topic: "long context", isNew: false },
  { slug: "longllmlingua", topic: "compression", isNew: false },
  { slug: "self-rag", topic: "retrieval", isNew: false },
  { slug: "memgpt", topic: "agent memory", isNew: false },
  { slug: "energy-optimal-retrieval-depth-in-rag", topic: "retrieval", isNew: true },
] as const;

const DEADLINES = [
  { date: "Dec 02", title: "Seminar: long-context failure modes", reads: "lost-in-the-middle, longllmlingua" },
  { date: "Dec 05", title: "Problem set 3: retrieval-augmented QA", reads: "self-rag" },
  { date: "Dec 12", title: "Lit review draft: memory for agents", reads: "memgpt" },
] as const;

/** Honest, simplified HTML rendering of the KODA workspace: library, cited answer, reading brief. */
export default function WorkspacePreview() {
  return (
    <figure className={s.preview}>
      <div className={`shell ${s.previewShell}`}>
        <div className={`inset ${s.previewInset}`}>
          <div className={s.previewBar} aria-hidden="true">
            <span />
            <span />
            <span />
            <span className={`mono ${s.previewPath}`}>koda · vault</span>
          </div>
          <div className={s.previewGrid}>
            <section className={s.paneLibrary} aria-label="Library">
              <p className={s.paneLabel}>Library</p>
              <ul className={s.noteList}>
                {LIBRARY.map((n) => (
                  <li key={n.slug}>
                    <span className={`mono ${s.noteSlug}`}>[[{n.slug}]]</span>
                    <span className={s.noteTopic}>
                      {n.topic}
                      {n.isNew && <span className={`chip chip-leaf ${s.newChip}`}>new</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className={s.paneAnswer} aria-label="Cited answer">
              <p className={s.paneLabel}>Ask your library</p>
              <p className={s.question}>Why do long prompts lose facts in the middle?</p>
              <p className={s.answer}>
                Models use information at the start and end of a long context far better than in the middle.
                <Cite id="lost-in-the-middle#2" /> Compressing the prompt around the question keeps the key facts
                within reach. <Cite id="longllmlingua#1" />
              </p>
              <p className={`mono ${s.telemetry}`}>2 / 2 sentences cited · under a 2,500-token budget</p>
            </section>

            <section className={s.paneBrief} aria-label="Reading brief">
              <p className={s.paneLabel}>Reading brief</p>
              <ul className={s.deadlines}>
                {DEADLINES.map((d) => (
                  <li key={d.title}>
                    <span className={`mono ${s.deadlineDate}`}>{d.date}</span>
                    <span>
                      <strong>{d.title}</strong>
                      <span className={s.deadlineReads}>read {d.reads}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <figcaption className={`serif ${s.caption}`}>A simplified rendering of the KODA workspace, using notes from the demo vault.</figcaption>
    </figure>
  );
}

function Cite({ id }: { id: string }) {
  return <span className={`mono ${s.cite}`}>{id}</span>;
}
