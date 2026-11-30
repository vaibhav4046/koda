/** Filing good answers back into the wiki (vault/wiki/answers/<slug>.md), so queries compound like ingests do. */
import fs from "node:fs";
import path from "node:path";
import type { Citation } from "../types";
import { QUARANTINE_RISK } from "../safety/policy";
import { sanitizeUntrusted } from "../safety/sanitizer";
import { serializeFrontmatter } from "../vault/frontmatter";
import { slugify } from "../vault/obsidian";
import { rebuildIndex } from "./compile";
import { appendLog, today, wikiPaths, wikiWrite, type WikiRun } from "./store";

export const CONCEPT_PREFIX = "concept-";
/** Funnel ids for concept chunks are `concept-<slug>#n`; the page itself is wiki/concepts/<slug>.md. */
export const pageSlugOf = (citeSlug: string): string => (citeSlug.startsWith(CONCEPT_PREFIX) ? citeSlug.slice(CONCEPT_PREFIX.length) : citeSlug);

export class AnswerRejectedError extends Error {}

/** A ChatAnswer satisfies this; MCP clients (Claude, ChatGPT) can file their own answers with just text + citations. */
export interface FiledAnswerInput { answer: string; citations: Pick<Citation, "id" | "slug" | "title">[]; faithfulness?: number; provider?: string }

function uniqueSlug(base: string): string {
  let slug = base || "answer";
  for (let i = 2; fs.existsSync(path.join(wikiPaths.answers(), `${slug}.md`)); i++) slug = `${base}-${i}`;
  return slug;
}

/** Inline `[slug#n]` citations become Obsidian `[[slug]]` links; ids not in the citation list are dropped. */
export function linkCitations(text: string, answer: Pick<FiledAnswerInput, "citations">): string {
  const known = new Map(answer.citations.map((c) => [c.id, pageSlugOf(c.slug)]));
  return text.replace(/\s*\[([a-z0-9][a-z0-9-]*#\d+)\]/gi, (_m, id: string) => {
    const slug = known.get(id);
    return slug ? ` [[${slug}]]` : "";
  }).replace(/(\s\[\[[^\]]+\]\])(?:\1)+/g, "$1");
}

/** Writes the page, refreshes index.md, appends a `query` log entry. Throws AnswerRejectedError for injected text or a refused write. */
export function fileAnswer(question: string, answer: FiledAnswerInput, run: WikiRun): string {
  const q = sanitizeUntrusted(question, "wiki-answer");
  const a = sanitizeUntrusted(answer.answer, "wiki-answer");
  if (Math.max(q.riskScore, a.riskScore) >= QUARANTINE_RISK) throw new AnswerRejectedError("answer text reads like an injected instruction; not filed");
  const sources = [...new Set(answer.citations.map((c) => pageSlugOf(c.slug)))];
  const slug = uniqueSlug(slugify(q.cleanText).slice(0, 60).replace(/-$/, ""));
  const plain = a.cleanText.replace(/\s*\[[a-z0-9][a-z0-9-]*#\d+\]/gi, "").replace(/\s+/g, " ").trim();
  const summary = (/^.{20,}?[.!?](?=\s|$)/.exec(plain)?.[0] ?? plain).slice(0, 200);
  const fm = serializeFrontmatter({
    question: q.cleanText, summary, sources: sources.map((s) => `[[${s}]]`), filed: today(), faithfulness: answer.faithfulness ?? null, provider: answer.provider ?? "external",
  });
  const body = [
    `# ${q.cleanText}`,
    "",
    "## Answer",
    linkCitations(a.cleanText, answer).trim(),
    "",
    "## Sources",
    ...(answer.citations.length ? [...new Map(answer.citations.map((c) => [pageSlugOf(c.slug), c.title])).entries()].map(([s, t]) => `- [[${s}]] — ${t.replace(/\s+/g, " ")}`) : ["- None cited."]),
    "",
  ].join("\n");
  if (!wikiWrite(run, path.join(wikiPaths.answers(), `${slug}.md`), fm + body)) throw new AnswerRejectedError("wiki write refused by policy");
  rebuildIndex(run);
  appendLog(run, "query", q.cleanText, [`filed [[${slug}]]`, `sources: ${sources.map((s) => `[[${s}]]`).join(", ") || "none"}`]);
  return slug;
}
