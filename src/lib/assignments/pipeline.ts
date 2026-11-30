/**
 * One agent run per posted assignment: the normal planner -> scout -> sentry -> curator -> scribe path on the
 * assignment's topic (so novelty-vs-vault and filing are unchanged), then the planner checks what the vault
 * already held (funnel query) and writes a backward reading plan into the assignment note before the brief.
 */
import type { Assignment, RunSummary } from "../types";
import { noteToDoc, runFunnel } from "../context/funnel";
import { listNotes } from "../vault/obsidian";
import { startRun } from "../watch/daemon";
import type { Tracer } from "../trace";
import { backwardPlan, pickReadings, shortDay } from "./plan";
import { addAssignmentDeadline, getAssignment, saveAssignment } from "./store";

const HELD_BUDGET = 1500;
/** A held note counts as relevant when its best chunk scores at least this share of the top hit. */
const HELD_RELATIVE = 0.35;

/** Vault notes (not filed in this run) that the funnel ranks as relevant to the topic, best first. */
export function heldFor(topic: string, exclude: string[]): string[] {
  const docs = listNotes().filter((n) => !exclude.includes(n.slug)).map(noteToDoc);
  if (!docs.length) return [];
  const pack = runFunnel(topic, docs, { budget: HELD_BUDGET }).pack;
  const top = Math.max(0, ...pack.map((c) => c.score));
  const best = new Map<string, number>();
  for (const c of pack) if (c.score >= top * HELD_RELATIVE && c.score > 0.05) best.set(c.slug, Math.max(best.get(c.slug) ?? 0, c.score));
  return [...best.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s);
}

const dueLabel = (a: Assignment) => (a.due ? shortDay(a.due) : "unknown (needs due date)");

function hooks(slug: string) {
  return {
    start: (t: Tracer) => {
      const a = getAssignment(slug);
      if (!a) return;
      t.emit("planner", "step", `Assignment posted: ${a.title}, due ${dueLabel(a)}`, { slug, topic: a.topic, source: a.source });
      t.emit("planner", "decision", a.due ? `Deadline ${a.due} on deadlines.md -> [[${slug}]]` : "No due date stated: marked 'needs due date' on Today (not guessed)");
    },
    beforeBrief: (t: Tracer, filed: string[]) => {
      const a = getAssignment(slug);
      if (!a) return;
      const held = heldFor(a.topic, filed);
      t.emit("planner", "tool_result", `Vault already holds ${held.length} relevant note${held.length === 1 ? "" : "s"} for "${a.topic}"`, { held: held.slice(0, 6), newlyFiled: filed });
      const done = new Set(a.readings.filter((r) => r.done).map((r) => r.slug));
      const readings = backwardPlan(pickReadings(held, filed), a.due, a.planFrom).map((r) => ({ ...r, done: done.has(r.slug) }));
      const next: Assignment = { ...a, readings };
      saveAssignment(next);
      addAssignmentDeadline(next, "planner");
      t.emit("planner", "decision", `Assignment posted: ${a.title}, due ${dueLabel(a)} → plan ${readings.length} readings`, {
        plan: readings.map((r) => `Read [[${r.slug}]]${r.by ? ` by ${shortDay(r.by)}` : ""}`),
      });
    },
  };
}

export async function runAssignmentPipeline(slug: string): Promise<RunSummary | null> {
  const a = getAssignment(slug);
  if (!a) return null;
  const opts = { trigger: "assignment" as const, topic: a.topic, hooks: hooks(slug) };
  let run = startRun(opts);
  // Another run was active and we joined it: our hooks did not run, so start ours once it ends.
  if (run.joined) {
    await run.done;
    run = startRun(opts);
  }
  return run.done;
}
