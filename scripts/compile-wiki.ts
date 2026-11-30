/**
 * CLI: `npm run wiki:compile [-- --no-llm] [-- --all]` folds vault/papers notes not yet in any concept page (all with --all) into the wiki,
 * then lints it. Each source is its own wiki run (own write and LLM caps); every write is policy-gated and audited.
 */
import { loadEnv } from "../src/lib/fsio";
import { listNotes } from "../src/lib/vault/obsidian";
import { integrateSource, listConcepts } from "../src/lib/wiki/compile";
import { lintSummary, lintWiki } from "../src/lib/wiki/lint";
import { newWikiRun } from "../src/lib/wiki/store";

loadEnv();
const useLlm = !process.argv.includes("--no-llm");
const everything = process.argv.includes("--all");

async function main(): Promise<void> {
  const notes = listNotes().sort((a, b) => a.filedAt.localeCompare(b.filedAt));
  const done = new Set(everything ? [] : listConcepts().flatMap((c) => c.sources.map((s) => s.slug)));
  const todo = notes.filter((n) => !done.has(n.slug));
  let llmCalls = 0;
  for (const note of todo) {
    const run = newWikiRun("librarian", useLlm);
    const r = await integrateSource(note, run, { notes });
    llmCalls += run.llmCalls;
    process.stdout.write(`${note.slug}: ${r.concepts.join(", ") || "(no concepts)"}${r.tensions ? `, ${r.tensions} tension(s)` : ""}\n`);
  }
  const lint = lintWiki(newWikiRun("librarian", false));
  const concepts = listConcepts();
  process.stdout.write(`\n${todo.length} of ${notes.length} sources integrated -> ${concepts.length} concept pages, ${llmCalls} LLM calls\n`);
  process.stdout.write(`${concepts.map((c) => `${c.slug} (${c.sources.length})`).join(", ")}\nLint: ${lintSummary(lint)}\n`);
}

main().catch((err: unknown) => {
  process.stderr.write(`wiki:compile failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
