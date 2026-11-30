import s from "./Landing.module.css";

const FAQS = [
  {
    q: "What does KODA do without me?",
    a: "On its schedule it fetches new papers, screens them for injected instructions, ranks them against your interests, files the keepers as linked notes in your vault and updates your reading brief. Every step is traced and you can watch it live.",
  },
  {
    q: "Do I need an API key or an account?",
    a: "No. Without a key KODA runs in sandbox mode: sources, retrieval, ranking, guardrails, the kill switch and the audit trail are all real, and answers are extractive with citations. A free Groq key switches the writing to a stronger model.",
  },
  {
    q: "Where do my notes live?",
    a: "In plain Markdown files in a folder on your machine. Open that folder in Obsidian and it just works. There is no database.",
  },
  {
    q: "Can it make things up?",
    a: "Answers come only from your library. Every sentence has to cite a chunk that was in the packed context; sentences without a valid citation are flagged and lower the faithfulness score shown under the answer.",
  },
  {
    q: "What stops it from deleting my work?",
    a: "Deletes and overwrites wait for your approval. Email, posting and spending are blocked in code. The kill switch halts everything, and the hash-chained audit log records every write.",
  },
  {
    q: "Can I use it from Claude or another assistant?",
    a: "Yes. KODA exposes ten MCP tools over HTTP and stdio, so Claude Code, Claude Desktop or Cursor can query your library, read your brief and start a run. Deletes through MCP still wait for approval.",
  },
  {
    q: "How big a library can it handle?",
    a: "The funnel is benchmarked on a synthetic corpus of 10,000 documents and 120,000 chunks. It held its token ceiling with a median query time of about 475 ms on a laptop. We have not tested beyond that.",
  },
] as const;

/** Native <details> accordion: keyboard and screen-reader friendly with no client JS. */
export default function Faq() {
  return (
    <section id="faq" className={s.section} aria-labelledby="faq-title">
      <div className={s.faqLayout}>
        <div>
          <h2 id="faq-title" className={`display ${s.h2}`}>
            Questions, <em className={s.neon}>answered</em>
          </h2>
          <p className={s.sectionLede}>The short version of what people ask first.</p>
        </div>
        <div className={s.faqList}>
          {FAQS.map((item) => (
            <details key={item.q} className={s.faqItem}>
              <summary>
                <span>{item.q}</span>
                <span className={s.faqIcon} aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
