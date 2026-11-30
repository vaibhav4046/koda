/**
 * The weekly Friday reading brief (vault/reading-brief.md): due this week with reading plans, new this week by run,
 * carry-over, and the confusion radar. Rebuilt by the briefer on every run; the scheduler guarantees one on Fridays.
 */
import fs from "node:fs";
import path from "node:path";
import type { Assignment, Deadline, NoteCard, TraceEvent } from "../types";
import { p, paths, readJson, readJsonl, writeJson } from "../fsio";
import { appendAudit } from "../safety/audit";
import { evaluateAction } from "../safety/policy";
import { Tracer, newRunId } from "../trace";
import { writeBrief } from "./briefer";
import { confusionRadar, loadProfile } from "../context/cognition";
import { listDeadlines } from "../vault/deadlines";
import { listNotes } from "../vault/obsidian";
import { listAssignments } from "../assignments/store";
import { isoDay } from "../assignments/parse";
import { shortDay } from "../assignments/plan";

export interface WeekRun { runId: string; startedAt: string; trigger: string; topic: string; filed: string[] }

export interface WeeklyBriefInput {
  now: Date;
  deadlines: Deadline[];
  assignments: Assignment[];
  notes: Pick<NoteCard, "slug" | "title" | "summary" | "status" | "filedAt">[];
  runs: WeekRun[];
  confusion: { term: string; count: number }[];
}

const CARRY_MAX = 6;
const DUE_WINDOW_DAYS = 7;

/** Local Monday 00:00 of the week containing `now`. */
export function weekStart(now: Date): Date {
  const back = (now.getDay() + 6) % 7;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
}

function dueThisWeek(i: WeeklyBriefInput, monday: string): string[] {
  const horizon = isoDay(new Date(i.now.getFullYear(), i.now.getMonth(), i.now.getDate() + DUE_WINDOW_DAYS));
  const bySlug = new Map(i.assignments.map((a) => [a.slug, a]));
  const lines: string[] = [];
  for (const d of i.deadlines.filter((x) => x.due >= monday && x.due <= horizon)) {
    lines.push(`- **${shortDay(d.due)}** ${d.title} (${d.kind})`);
    const a = d.linked.map((l) => bySlug.get(l)).find((x): x is Assignment => x !== undefined);
    if (a) lines.push(...a.readings.map((r) => `  - Read [[${r.slug}]]${r.by ? ` by ${shortDay(r.by)}` : ""}${r.done ? " (done)" : ""}`));
    else if (d.linked.length) lines.push(`  - Read ${d.linked.map((l) => `[[${l}]]`).join(", ")}`);
  }
  for (const a of i.assignments.filter((x) => !x.due && x.status !== "done")) {
    lines.push(`- **Needs due date**: [[${a.slug}]] ${a.title} (set it on Today; KODA will not guess)`);
  }
  return lines.length ? lines : ["- Nothing due in the next seven days."];
}

function newThisWeek(i: WeeklyBriefInput, mondayIso: string): string[] {
  const fresh = i.notes.filter((n) => n.filedAt >= mondayIso);
  if (!fresh.length) return ["- Nothing filed since Monday yet."];
  const bySlug = new Map(fresh.map((n) => [n.slug, n]));
  const used = new Set<string>();
  const out: string[] = [];
  for (const r of [...i.runs].sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
    const notes = r.filed.map((s) => bySlug.get(s)).filter((n): n is WeeklyBriefInput["notes"][number] => n !== undefined && !used.has(n.slug));
    if (!notes.length) continue;
    notes.forEach((n) => used.add(n.slug));
    out.push(`### ${shortDay(r.startedAt)} ${r.startedAt.slice(11, 16)} · ${r.trigger} run${r.topic ? ` on "${r.topic}"` : ""}`, ...notes.map((n) => `- [[${n.slug}]] - ${n.summary}`), "");
  }
  const other = fresh.filter((n) => !used.has(n.slug));
  if (other.length) out.push("### Added by hand or import", ...other.map((n) => `- [[${n.slug}]] - ${n.summary}`), "");
  return out;
}

export function composeWeeklyBrief(i: WeeklyBriefInput): string {
  const monday = weekStart(i.now);
  const mondayDay = isoDay(monday);
  const carry = i.notes.filter((n) => n.status === "unread" && n.filedAt < monday.toISOString()).slice(0, CARRY_MAX);
  return [
    `# Friday reading brief — week of ${shortDay(mondayDay)}`,
    "",
    `Rebuilt ${shortDay(isoDay(i.now))} ${String(i.now.getHours()).padStart(2, "0")}:${String(i.now.getMinutes()).padStart(2, "0")} by the briefer. It is rebuilt after every run and guaranteed once every Friday.`,
    "",
    "## Due this week",
    ...dueThisWeek(i, mondayDay),
    "",
    "## New this week",
    ...newThisWeek(i, monday.toISOString()),
    "",
    "## Carry over",
    ...(carry.length ? carry.map((n) => `- [[${n.slug}]] (filed ${shortDay(n.filedAt)}, still unread)`) : ["- Nothing left unread from earlier weeks."]),
    "",
    "## Questions you kept asking",
    ...(i.confusion.length ? i.confusion.map((c) => `- ${c.term} (${c.count}x) - worth a focused read`) : ["- Nothing repeated yet."]),
    "",
  ].join("\n");
}

/** Runs since Monday, from traces/runs/<runId>.jsonl (run_start topic + run_end summary). */
export function runsSince(since: Date): WeekRun[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(paths.runs()).filter((f) => f.endsWith(".jsonl"));
  } catch {
    return [];
  }
  const out: WeekRun[] = [];
  for (const f of files) {
    const full = path.join(paths.runs(), f);
    if (fs.statSync(full).mtime < since) continue;
    const events = readJsonl<TraceEvent>(full);
    const end = events.find((e) => e.kind === "run_end")?.data;
    const filed = Array.isArray(end?.filed) ? end.filed.map(String) : [];
    if (!filed.length) continue;
    const start = events.find((e) => e.kind === "run_start");
    out.push({ runId: f.slice(0, -6), startedAt: start?.ts ?? "", trigger: String(end?.trigger ?? "run"), topic: typeof start?.data?.topic === "string" ? start.data.topic : "", filed });
  }
  return out;
}

/** `current` is the run in progress (its run_end is not written yet). */
export function buildWeeklyBrief(now = new Date(), current?: WeekRun): string {
  const notes = listNotes().sort((a, b) => b.filedAt.localeCompare(a.filedAt));
  return composeWeeklyBrief({ now, deadlines: listDeadlines(), assignments: listAssignments(), notes, runs: [...runsSince(weekStart(now)).filter((r) => r.runId !== current?.runId), ...(current ? [current] : [])], confusion: confusionRadar(loadProfile()) });
}

const fridayFile = () => p(".koda", "friday-brief.json");

/**
 * Friday guarantee: from Friday 00:00 (local) until the week ends, makes sure this week's brief was rebuilt once,
 * so a Friday the server was off is caught up on the first tick after it starts. Returns true if it rebuilt.
 */
export function ensureFridayBrief(now = new Date()): boolean {
  const monday = weekStart(now);
  const friday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 4);
  const week = isoDay(monday);
  if (now < friday || readJson<{ week?: string }>(fridayFile(), {}).week === week) return false;
  const gate = evaluateAction({ action: "update_brief", actor: "briefer", target: "reading-brief.md" });
  appendAudit({ actor: "briefer", action: "update_brief", target: "reading-brief.md", decision: gate.verdict, reason: `Friday brief, week of ${week}: ${gate.reason}`, input: { week } });
  if (gate.verdict !== "ALLOW") return false;
  writeBrief(buildWeeklyBrief(now));
  writeJson(fridayFile(), { week, at: now.toISOString() });
  new Tracer(newRunId()).emit("briefer", "step", `Friday reading brief rebuilt for the week of ${shortDay(week)}${now.getDay() === 5 ? "" : " (catch-up)"}`, { week });
  return true;
}
