/** Assignment notes on disk, plus the policy-gated, audited deadline write that links them. */
import fs from "node:fs";
import path from "node:path";
import type { Assignment, AssignmentStatus } from "../types";
import { p, readText, writeText } from "../fsio";
import { appendAudit } from "../safety/audit";
import { evaluateAction } from "../safety/policy";
import { upsertDeadline } from "../vault/deadlines";
import { slugify } from "../vault/obsidian";
import { isoDay } from "./parse";
import { backwardPlan, composeAssignmentNote, parseAssignmentNote } from "./plan";

export const assignmentsDir = (): string => p("vault", "assignments");
export const inboxDir = (): string => p("vault", "assignments", "inbox");
const file = (slug: string) => path.join(assignmentsDir(), `${slug}.md`);
export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,80}$/;

export const assignmentSlug = (title: string): string => slugify(title) || `assignment-${Date.now()}`;

export function getAssignment(slug: string): Assignment | null {
  if (!SLUG_RE.test(slug)) return null;
  const raw = readText(file(slug));
  return raw === null ? null : parseAssignmentNote(slug, raw);
}

export function listAssignments(): Assignment[] {
  let names: string[] = [];
  try {
    names = fs.readdirSync(assignmentsDir()).filter((n) => n.endsWith(".md"));
  } catch {
    return [];
  }
  return names
    .map((n) => getAssignment(n.slice(0, -3)))
    .filter((a): a is Assignment => a !== null)
    .sort((a, b) => (a.due ?? "0000").localeCompare(b.due ?? "0000"));
}

export function saveAssignment(a: Assignment): void {
  writeText(file(a.slug), composeAssignmentNote(a));
}

/** Puts the assignment on vault/deadlines.md (linked to its note and readings). Returns false if policy blocked it. */
export function addAssignmentDeadline(a: Assignment, actor: string): boolean {
  if (!a.due) return false;
  const decision = evaluateAction({ action: "add_deadline", actor, target: a.slug });
  appendAudit({ actor, action: "add_deadline", target: a.slug, decision: decision.verdict, reason: decision.reason, input: { due: a.due, title: a.title } });
  if (decision.verdict !== "ALLOW") return false;
  upsertDeadline({ due: a.due, title: a.title, kind: "assignment", key: a.slug, links: a.readings.map((r) => r.slug) });
  return true;
}

export interface AssignmentPatch { due?: string; status?: AssignmentStatus; reading?: { slug: string; done: boolean } }

/** User edits from Today: supply a missing due date (replans from today), mark done, tick a reading. */
export function patchAssignment(slug: string, patch: AssignmentPatch, now = new Date()): Assignment | null {
  const a = getAssignment(slug);
  if (!a) return null;
  let next: Assignment = { ...a };
  if (patch.due && patch.due !== a.due) {
    const planFrom = isoDay(now);
    const done = new Set(a.readings.filter((r) => r.done).map((r) => r.slug));
    const readings = backwardPlan(a.readings.map((r) => r.slug), patch.due, planFrom).map((r) => ({ ...r, done: done.has(r.slug) }));
    next = { ...next, due: patch.due, planFrom, readings, status: a.status === "done" ? "done" : "planned" };
  }
  if (patch.status) next = { ...next, status: patch.status };
  if (patch.reading) {
    const { slug: rs, done } = patch.reading;
    next = { ...next, readings: next.readings.map((r) => (r.slug === rs ? { ...r, done } : r)) };
  }
  saveAssignment(next);
  if (patch.due) addAssignmentDeadline(next, "operator");
  return next;
}
