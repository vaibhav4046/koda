/** Backward reading plan from a due date, and the assignment note format (vault/assignments/<slug>.md). */
import type { Assignment, AssignmentReading, AssignmentStatus } from "../types";
import { parseFrontmatter, serializeFrontmatter } from "../vault/frontmatter";
import { isoDay } from "./parse";

export const MAX_READINGS = 4;
const DAY_MS = 86_400_000;

const parseDay = (iso: string): Date => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** "Wed 3 Dec" */
export const shortDay = (iso: string): string =>
  parseDay(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

/**
 * Plans backward from the due date: the last reading is due the day before the deadline (a day left to write),
 * earlier ones step back evenly, never before `from`. Earliest first, so the list reads as a schedule.
 */
export function backwardPlan(slugs: string[], due: string | null, from: string): { slug: string; by: string | null }[] {
  const picked = slugs.slice(0, MAX_READINGS);
  if (!due) return picked.map((slug) => ({ slug, by: null }));
  const start = parseDay(from).getTime();
  const last = Math.max(start, parseDay(due).getTime() - DAY_MS);
  const span = Math.round((last - start) / DAY_MS);
  const gaps = Math.max(1, picked.length - 1);
  return picked.map((slug, i) => {
    // Spread evenly over [from, due - 1]: the last reading lands on due - 1, the first as early as `from`.
    const back = Math.round(((picked.length - 1 - i) * span) / gaps);
    const by = new Date(Math.max(start, last - back * DAY_MS));
    return { slug, by: isoDay(by) };
  });
}

/** Held notes that matched the topic come first (already in hand), then this run's new papers; 2-4 total when available. */
export function pickReadings(held: string[], filed: string[]): string[] {
  const out: string[] = [];
  const add = (s: string | undefined) => {
    if (s && !out.includes(s) && out.length < MAX_READINGS) out.push(s);
  };
  held.slice(0, 2).forEach(add);
  filed.slice(0, 2).forEach(add);
  [...held, ...filed].forEach(add);
  return out;
}

const READ_LINE = /^- \[( |x)\] Read \[\[([^\]|#]+)\]\]/;

export function composeAssignmentNote(a: Assignment): string {
  const fm = serializeFrontmatter({
    title: a.title, due: a.due, posted: a.posted, planFrom: a.planFrom, status: a.status, topic: a.topic, source: a.source,
    readings: a.readings.map((r) => `[[${r.slug}]]`),
  });
  const plan = a.readings.length
    ? a.readings.map((r) => `- [${r.done ? "x" : " "}] Read [[${r.slug}]]${r.by ? ` by ${shortDay(r.by)}` : ""}`)
    : ["- No readings yet: the next run on this topic will add them."];
  return [
    fm, "", `# ${a.title}`, "",
    a.due ? `Due **${shortDay(a.due)}** (${a.due}) · posted ${shortDay(a.posted)} · topic: ${a.topic}` : `**Needs due date**: none was stated, so KODA did not guess. Posted ${shortDay(a.posted)} · topic: ${a.topic}`,
    "", "## Reading plan", ...plan, "", "## Assignment brief", a.brief.trim(), "",
  ].join("\n");
}

const STATUSES = new Set<AssignmentStatus>(["needs-due-date", "planned", "done"]);
const SOURCES = new Set<Assignment["source"]>(["inbox", "ics", "paste", "mcp"]);
const text = (v: unknown): string => (typeof v === "string" ? v : "");

export function parseAssignmentNote(slug: string, raw: string): Assignment {
  const { data, body } = parseFrontmatter(raw);
  const done = new Set<string>();
  for (const line of body.split(/\r?\n/)) {
    const m = READ_LINE.exec(line.trim());
    if (m?.[1] === "x") done.add(m[2].trim());
  }
  const slugs = (Array.isArray(data.readings) ? data.readings : []).map((r) => r.replace(/^\[\[|\]\]$/g, "").trim()).filter(Boolean);
  const due = /^\d{4}-\d{2}-\d{2}$/.test(text(data.due)) ? text(data.due) : null;
  const posted = text(data.posted) || new Date().toISOString();
  const planFrom = text(data.planFrom) || posted.slice(0, 10);
  const readings: AssignmentReading[] = backwardPlan(slugs, due, planFrom).map((r) => ({ ...r, done: done.has(r.slug) }));
  const status = text(data.status) as AssignmentStatus;
  const source = text(data.source) as Assignment["source"];
  const brief = body.split(/^## Assignment brief\s*$/m)[1]?.trim() ?? "";
  return {
    slug, title: text(data.title) || slug, due, posted, planFrom, topic: text(data.topic), readings, brief,
    status: STATUSES.has(status) ? status : due ? "planned" : "needs-due-date",
    source: SOURCES.has(source) ? source : "inbox",
  };
}
