/** Librarian: after the scribe files notes, compiles them into the wiki (concept pages, index, log), triages vault/inbox/, then lints. */
import type { VaultNote } from "../types";
import type { Tracer } from "../trace";
import { listNotes } from "../vault/obsidian";
import { integrateSource } from "../wiki/compile";
import { triageInbox } from "../wiki/inbox";
import { lintSummary, lintWiki, type LintFindings } from "../wiki/lint";
import { newWikiRun } from "../wiki/store";

export interface LibrarianResult { concepts: string[]; tensions: number; llmCalls: number; lint: LintFindings }

/** `checkpoint` runs before each source so the kill switch can halt mid-compile. */
export async function runLibrarian(t: Tracer, filed: string[], opts: { signal: AbortSignal; llmCallsUsed: number; checkpoint: () => void }): Promise<LibrarianResult> {
  const run = newWikiRun("librarian", true, opts.signal);
  run.llmCalls = opts.llmCallsUsed;
  const notes = listNotes();
  const bySlug = new Map(notes.map((n) => [n.slug, n]));
  const touched = new Set<string>();
  let tensions = 0;
  for (const slug of filed) {
    opts.checkpoint();
    const note: VaultNote | undefined = bySlug.get(slug);
    if (!note) continue;
    const r = await integrateSource(note, run, { notes });
    r.concepts.forEach((c) => touched.add(c));
    tensions += r.tensions;
  }
  const concepts = [...touched];
  if (filed.length) {
    t.emit("librarian", "decision", `Updated ${concepts.length} concept page${concepts.length === 1 ? "" : "s"}: ${concepts.join(", ") || "none"}`, { concepts, tensions, writes: run.writes });
  }
  const inbox = triageInbox();
  if (inbox.proposals.length || inbox.quarantined.length) {
    t.emit("librarian", "guardrail", `Inbox: ${inbox.proposals.length} item(s) proposed for filing, awaiting your approval${inbox.quarantined.length ? `; ${inbox.quarantined.length} quarantined` : ""}`, { proposals: inbox.proposals, quarantined: inbox.quarantined });
  }
  const lint = lintWiki(run);
  t.emit("librarian", "step", `Lint: ${lintSummary(lint)}`, { orphans: lint.orphans.length, brokenLinks: lint.brokenLinks.length, tensions: lint.contradictions.length });
  return { concepts, tensions, llmCalls: run.llmCalls - opts.llmCallsUsed, lint };
}
