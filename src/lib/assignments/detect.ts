/**
 * The ASSIGNMENT trigger. Sources: drop folder vault/assignments/inbox/ (*.md, *.txt), an optional course
 * calendar (KODA_ASSIGNMENTS_ICS, cached 15 min), and direct posts (API paste, MCP). New items are detected
 * once (seen-set in .koda/assignments.json), sanitized, parsed, filed, and queued for an agent run.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Assignment } from "../types";
import { p, readJson, writeJson } from "../fsio";
import { appendAudit } from "../safety/audit";
import { QUARANTINE_RISK, evaluateAction } from "../safety/policy";
import { sanitizeUntrusted } from "../safety/sanitizer";
import { systemTracer } from "../trace";
import { fetchWithRetry } from "../watch/http";
import { isoDay, parseAssignment, parseIcs } from "./parse";
import { backwardPlan } from "./plan";
import { addAssignmentDeadline, assignmentSlug, getAssignment, inboxDir, saveAssignment } from "./store";
import { runAssignmentPipeline } from "./pipeline";

export interface PostedItem { key: string; text: string; posted: Date; fallbackTitle: string; source: Assignment["source"] }

interface State { seen: string[]; fridayBrief?: string }
const stateFile = () => p(".koda", "assignments.json");
export const loadState = (): State => readJson<State>(stateFile(), { seen: [] });
export const saveState = (s: State): void => writeJson(stateFile(), s);

const MAX_BYTES = 64_000;
const ICS_TTL_MS = 15 * 60_000;
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);

/** New .md/.txt files in the inbox (a renamed or edited file counts as newly posted). */
export function scanInbox(seen = new Set(loadState().seen)): PostedItem[] {
  let names: string[] = [];
  try {
    names = fs.readdirSync(inboxDir()).filter((n) => /\.(md|txt)$/i.test(n));
  } catch {
    return [];
  }
  const out: PostedItem[] = [];
  for (const name of names.sort()) {
    const full = path.join(inboxDir(), name);
    const stat = fs.statSync(full);
    if (!stat.isFile() || stat.size > MAX_BYTES) continue;
    const text = fs.readFileSync(full, "utf8");
    const key = `inbox:${name}:${sha(text)}`;
    if (!seen.has(key)) out.push({ key, text, posted: stat.mtime, fallbackTitle: name.replace(/\.(md|txt)$/i, ""), source: "inbox" });
  }
  return out;
}

const icsCache = globalThis as typeof globalThis & { __kodaIcs?: { at: number; items: PostedItem[] } };

async function scanIcs(now: Date, seen: Set<string>): Promise<PostedItem[]> {
  const url = process.env.KODA_ASSIGNMENTS_ICS?.trim();
  if (!url || !/^https?:\/\//i.test(url)) return [];
  const cached = icsCache.__kodaIcs;
  if (!cached || now.getTime() - cached.at > ICS_TTL_MS) {
    try {
      const res = await fetchWithRetry(url, { timeoutMs: 8000, retries: 1 });
      const items = parseIcs((await res.text()).slice(0, 2_000_000)).map((e): PostedItem => ({
        key: `ics:${e.uid}`, posted: e.stamp ? new Date(`${e.stamp}T12:00:00`) : now, fallbackTitle: e.summary || "Course assignment", source: "ics",
        text: `# ${e.summary}\n\n${e.description}${e.due ? `\n\nDue: ${e.due}` : ""}`,
      }));
      icsCache.__kodaIcs = { at: now.getTime(), items };
    } catch (err) {
      icsCache.__kodaIcs = { at: now.getTime(), items: cached?.items ?? [] };
      systemTracer().emit("system", "error", `Course calendar fetch failed: ${(err as Error).message}`);
    }
  }
  return (icsCache.__kodaIcs?.items ?? []).filter((i) => !seen.has(i.key));
}

/** Files one posted assignment (note + deadline) and queues its agent run. Null if quarantined or blocked. */
export function postAssignment(item: PostedItem, actor = "planner"): Assignment | null {
  const state = loadState();
  if (state.seen.includes(item.key)) return null;
  saveState({ ...state, seen: [...state.seen, item.key] });
  const verdict = sanitizeUntrusted(item.text, `assignment:${item.source}`);
  const gate = evaluateAction({ action: "post_assignment", actor, target: item.key, riskScore: verdict.riskScore });
  appendAudit({ actor, action: "post_assignment", target: item.key, decision: gate.verdict, reason: gate.reason, input: item.text });
  if (gate.verdict !== "ALLOW") {
    systemTracer().emit("sentry", "guardrail", `Assignment ${item.key} not posted: ${gate.reason}`, { patterns: verdict.blockedPatterns, risk: verdict.riskScore, quarantined: verdict.riskScore >= QUARANTINE_RISK });
    return null;
  }
  const parsed = parseAssignment(verdict.cleanText, item.posted, item.fallbackTitle);
  if (parsed.clarify) systemTracer().emit("planner", "decision", `${parsed.title}: ${parsed.clarify} Marked 'needs due date' (not picked)`, { key: item.key });
  const slug = assignmentSlug(parsed.title);
  const prior = getAssignment(slug);
  const planFrom = isoDay(item.posted);
  const a: Assignment = {
    slug, title: parsed.title, due: parsed.due, posted: item.posted.toISOString(), planFrom, topic: parsed.topic || parsed.title,
    status: parsed.due ? "planned" : "needs-due-date", source: item.source, brief: verdict.cleanText,
    readings: backwardPlan(prior?.readings.map((r) => r.slug) ?? [], parsed.due, planFrom).map((r) => ({ ...r, done: false })),
  };
  saveAssignment(a);
  addAssignmentDeadline(a, actor);
  enqueue(slug);
  return a;
}

/** Paste / MCP post: same path as dropping a file in the inbox (the file is the record). */
export function postAssignmentText(text: string, source: "paste" | "mcp", now = new Date()): Assignment | null {
  const name = `${source}-${isoDay(now)}-${sha(text)}.md`;
  fs.mkdirSync(inboxDir(), { recursive: true });
  fs.writeFileSync(path.join(inboxDir(), name), text, "utf8");
  return postAssignment({ key: `inbox:${name}:${sha(text)}`, text, posted: now, fallbackTitle: `Assignment ${isoDay(now)}`, source });
}

const queue = globalThis as typeof globalThis & { __kodaAssignmentQueue?: Promise<void> };

function enqueue(slug: string): void {
  queue.__kodaAssignmentQueue = (queue.__kodaAssignmentQueue ?? Promise.resolve()).then(() =>
    runAssignmentPipeline(slug).then(() => undefined, (err: unknown) => {
      systemTracer().emit("planner", "error", `Assignment pipeline failed for ${slug}: ${err instanceof Error ? err.message : String(err)}`);
    }),
  );
}

/** Resolves when every queued assignment run has finished (scripts, tests). */
export const assignmentsIdle = (): Promise<void> => queue.__kodaAssignmentQueue ?? Promise.resolve();

/** Scheduler tick: cheap (readdir + cached calendar); posts anything new. */
export async function checkAssignments(now = new Date()): Promise<Assignment[]> {
  const seen = new Set(loadState().seen);
  const items = [...scanInbox(seen), ...(await scanIcs(now, seen))];
  return items.map((i) => postAssignment(i)).filter((a): a is Assignment => a !== null);
}
