/** Pure composer for the "5-minute reading pack" note. Cites only slugs that exist in the vault. */

export interface PackPaper { slug: string; title: string; why: string; abstract: string; alreadyHad: boolean }
export interface PackInput { sourceTitle: string; sourceUrl: string; sourceSlug: string | null; description: string; papers: PackPaper[] }

const PACK_MINUTES = 5;

const firstSentences = (text: string, n: number): string =>
  (text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g) ?? [text]).slice(0, n).join(" ").trim().slice(0, 320);

const firstSentence = (text: string): string => firstSentences(text, 1) || text.slice(0, 160);

/** Builds markdown where every bullet ends with a [[wikilink]] that passed `exists`. */
export function composePack(input: PackInput, exists: (slug: string) => boolean): string {
  const cite = (slug: string | null): string => (slug && exists(slug) ? ` [[${slug}]]` : "");
  const papers = input.papers.filter((p) => exists(p.slug));
  const src = cite(input.sourceSlug);
  const about = firstSentences(input.description, 2) || `${input.sourceTitle}.`;
  const per = Math.max(1, Math.floor((PACK_MINUTES - 1) / Math.max(1, papers.length)));
  const lines: string[] = [
    `# 5-minute reading pack: ${input.sourceTitle}`,
    "",
    `Source: ${input.sourceUrl}${src}`,
    "",
    "## What it is about",
    `${about}${src}`,
    papers.length ? `It builds on ${papers.length} foundational paper${papers.length > 1 ? "s" : ""} listed below.${src}` : "No foundational papers could be resolved in time; start with the source itself.",
    "",
    "## Reading order",
    `1. The source itself (~1 min skim)${src}`,
    ...papers.map((p, i) => `${i + 2}. **${p.title}** (~${per} min) - ${p.why}.${p.alreadyHad ? " Already in your library." : ""}${cite(p.slug)}`),
    "",
    "## 3 key ideas",
    ...papers.slice(0, 3).map((p) => `- ${firstSentence(p.abstract || p.why)}${cite(p.slug)}`),
    "",
    "## Check yourself",
    ...papers.slice(0, 3).map((p) => `- What problem does "${p.title}" solve, and where does it show up in ${input.sourceTitle}?${cite(p.slug)}`),
  ];
  if (papers.length === 0) lines.push(`- What is the single main claim of ${input.sourceTitle}?${src}`);
  return `${lines.join("\n")}\n`;
}

/** Every [[slug]] in a body; used by tests and the route to prove no invented citations. */
export const citedSlugs = (body: string): string[] => [...body.matchAll(/\[\[([^\]|#]+)/g)].map((m) => m[1]);
