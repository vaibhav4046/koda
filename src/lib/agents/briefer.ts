/** Briefer: rewrites vault/reading-brief.md ("Friday brief") from this run's notes, deadlines and confusion radar. */
import type { Deadline, VaultNote } from "../types";
import { paths, writeText } from "../fsio";

export function composeBrief(filed: VaultNote[], deadlines: Deadline[], confusion: { term: string; count: number }[], recent: VaultNote[]): string {
  const today = new Date();
  const soon = deadlines.filter((d) => Date.parse(d.due) - today.getTime() < 14 * 86_400_000);
  const lines = [
    `# Friday brief - ${today.toISOString().slice(0, 10)}`,
    "",
    "## New this run",
    ...(filed.length ? filed.map((n) => `- [[${n.slug}]] - ${n.summary}`) : ["- Nothing new passed the novelty and safety gates this run."]),
    "",
    "## Deadlines",
    ...(soon.length
      ? soon.map((d) => `- ${d.due} **${d.title}** (${d.kind})${d.linked.length ? `: read ${d.linked.map((l) => `[[${l}]]`).join(", ")}` : ""}`)
      : ["- No deadlines in the next two weeks."]),
    "",
    "## You keep asking about",
    ...(confusion.length ? confusion.map((c) => `- ${c.term} (${c.count}x) - worth a focused read`) : ["- Nothing repeated yet."]),
    "",
    "## Recently filed",
    ...recent.slice(0, 5).map((n) => `- [[${n.slug}]]`),
    "",
  ];
  return lines.join("\n");
}

export function writeBrief(markdown: string): void {
  writeText(paths.brief(), markdown);
}
