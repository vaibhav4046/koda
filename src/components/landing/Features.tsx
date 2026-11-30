import s from "./Landing.module.css";

interface Feature {
  title: string;
  emphasis: string;
  body: string;
  detail: string;
  isWide?: boolean;
}

const FEATURES: readonly Feature[] = [
  {
    title: "Answers with",
    emphasis: "receipts",
    body: "KODA answers only from your library. Every sentence must cite a chunk that was really in context; anything unsupported is marked, not hidden.",
    detail: "citation lock · faithfulness score",
    isWide: true,
  },
  {
    title: "A fixed",
    emphasis: "budget",
    body: "A four-stage funnel decides what not to read, so an answer costs the same whether you hold ten notes or ten thousand.",
    detail: "default ceiling 2,500 tokens",
  },
  {
    title: "A living",
    emphasis: "wiki",
    body: "Notes link to notes. Each run adds [[wikilinks]] and backlinks, so your concepts connect without you drawing the map.",
    detail: "plain Obsidian Markdown",
  },
  {
    title: "Brief by your",
    emphasis: "deadlines",
    body: "The reading brief lists what is new, what to read for each due date, and the topics you keep asking about.",
    detail: "vault/reading-brief.md",
  },
  {
    title: "A feed that",
    emphasis: "explains",
    body: "Explore ranks papers with designs that large recommenders have published, and shows why each card scored what it did.",
    detail: "like files it · not for me teaches it",
  },
  {
    title: "Studio",
    emphasis: "outputs",
    body: "Grounded chat, reports, a weekly brief and a two-host podcast you can play, all built from your own notes.",
    detail: "same citations underneath",
  },
  {
    title: "Plugs into your",
    emphasis: "assistant",
    body: "Ten MCP tools over HTTP and stdio let Claude Code, Claude Desktop or Cursor query your library and read your brief.",
    detail: "npm run mcp",
    isWide: true,
  },
];

/** Bento of feature tiles: title with one neon word, a short body, and a mono detail line. */
export default function Features() {
  return (
    <section id="features" className={s.section} aria-labelledby="features-title">
      <div className={s.sectionHead}>
        <h2 id="features-title" className={`display ${s.h2}`}>
          Built for the <em className={s.neon}>reading</em> you actually do
        </h2>
        <p className={s.sectionLede}>
          A research agent is only useful if you can trust what it files and what it says. Each part below is real
          and runs in the open-source app.
        </p>
      </div>
      <ul className={s.bento}>
        {FEATURES.map((f) => (
          <li key={f.emphasis} className={`${s.tile} ${f.isWide ? s.tileWide : ""}`}>
            <h3 className={`display ${s.tileTitle}`}>
              {f.title} <span className={s.neon}>{f.emphasis}</span>
            </h3>
            <p className={s.tileBody}>{f.body}</p>
            <p className={`mono ${s.tileDetail}`}>{f.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
