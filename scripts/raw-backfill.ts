/**
 * `npm run raw:backfill`: gives every vault/papers note without a vault/raw/<slug>.md a raw lineage file.
 * Uses the write-once raw writer (policy-gated, audited); existing raw files are never touched, so a rerun writes 0.
 * The original abstract was not kept for preloaded notes, so the raw file holds what the note stored at filing.
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnv } from "../src/lib/fsio";
import { listNotes } from "../src/lib/vault/obsidian";
import { newWikiRun, wikiPaths, writeRaw } from "../src/lib/wiki/store";

loadEnv();
const section = (body: string, heading: string): string => body.split(`## ${heading}`)[1]?.split(/\n## /)[0]?.trim() ?? "";

let written = 0;
let skipped = 0;
let refused = 0;
for (const note of listNotes()) {
  if (fs.existsSync(path.join(wikiPaths.raw(), `${note.slug}.md`))) {
    skipped++;
    continue;
  }
  const claims = section(note.body, "Key claims");
  const text = `# ${note.title}

> ${note.url || note.arxivId || note.slug} (${note.source}), filed ${note.filedAt}; raw backfilled ${new Date().toISOString()} from the stored note (original abstract not cached)

## Abstract (as stored)
${note.summary}
${claims ? `\n## Key claims (as stored)\n${claims}\n` : ""}`;
  // One wiki run per source, like wiki:compile, so the per-run write cap never truncates the backfill.
  const r = writeRaw(newWikiRun("raw-backfill", false), note.slug, text);
  if (r.written) written++;
  else refused++;
}
process.stdout.write(`raw backfill: ${written} written, ${skipped} already had raw, ${refused} refused\n`);
