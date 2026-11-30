/** First-boot seeding: six interlinked notes, deadlines relative to now, and a starter reading brief. */
import fs from "node:fs";
import { ensureDir, paths, writeText } from "../fsio";
import { listNotes, writeNote } from "./obsidian";
import { SEED_NOTES, type SeedNote } from "./seed-notes";

const DAY = 86_400_000;
const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);

function seedBody(n: SeedNote): string {
  return [
    `# ${n.title}`,
    "",
    `## TL;DR\n${n.tldr}`,
    "",
    `## Key claims\n${n.claims.map((c) => `- ${c}`).join("\n")}`,
    "",
    `## Method\n${n.method}`,
    "",
    `## Limitations\n${n.limitations}`,
    "",
    `## Why it matters to you\n${n.why}`,
    "",
    `## Related\n${n.related.map((r) => `- [[${r}]]`).join("\n")}`,
    "",
  ].join("\n");
}

/** Idempotent: only seeds when vault/papers is empty. */
export function seedVault(): boolean {
  ensureDir(paths.papers());
  if (listNotes().length > 0) return false;
  const now = new Date().toISOString();
  for (const n of SEED_NOTES) {
    writeNote({
      slug: n.slug, title: n.title, authors: n.authors, publishedAt: n.publishedAt, source: "arxiv", tags: n.tags,
      status: "unread", url: `https://arxiv.org/abs/${n.arxivId}`, arxivId: n.arxivId, validFrom: n.publishedAt,
      validUntil: null, noveltyDelta: 1, filedAt: now, summary: n.tldr, body: seedBody(n),
    });
  }
  if (!fs.existsSync(paths.deadlines())) {
    writeText(paths.deadlines(), [
      "# Deadlines",
      "",
      "Format: `- [ ] YYYY-MM-DD | title | assignment/reading/submission | [[linked notes]]`",
      "",
      `- [ ] ${isoDay(2)} | Read for seminar: long-context failure modes | reading | [[lost-in-the-middle]] [[longllmlingua]]`,
      `- [ ] ${isoDay(5)} | Problem set 3: retrieval-augmented QA | assignment | [[retrieval-augmented-generation]] [[self-rag]]`,
      `- [ ] ${isoDay(12)} | Literature review draft: memory for LLM agents | submission | [[memgpt]] [[attention-is-all-you-need]]`,
      "",
    ].join("\n"));
  }
  if (!fs.existsSync(paths.brief())) {
    writeText(paths.brief(), "# Friday brief\n\nNo agent run yet. Run `npm run agent:run` or press Run in the app.\n");
  }
  return true;
}
