/** Natural-language schedules ("watch cs.AI every morning at 8") stored in .koda/schedules.json; tick() runs due ones daily. */
import crypto from "node:crypto";
import type { Schedule } from "../types";
import { paths, readJson, writeJson } from "../fsio";
import { appendAudit } from "../safety/audit";
import { isKilled } from "../safety/killswitch";
import { runAgent } from "./daemon";
import { checkAssignments } from "../assignments/detect";
import { ensureFridayBrief } from "../agents/weeklyBrief";

export type ParseResult = { schedule: Schedule } | { clarify: string };

const TOPIC_RE = /\b(?:watch|track|follow|monitor|find|scan|check)\s+(?:(?:new\s+)?papers?\s+(?:on|about)\s+)?(.+?)(?=\s+(?:every|each|daily|at|in the|tomorrow)\b|$)/i;
const TIME_RE = /\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i;

export function parseScheduleText(text: string): ParseResult {
  const input = text.trim();
  const topic = TOPIC_RE.exec(input)?.[1]?.replace(/["']/g, "").replace(/\.$/, "").trim() ?? "";
  const time = TIME_RE.exec(input);
  const missing = [!topic && "which topic to watch", !time && "what time to run"].filter(Boolean);
  if (missing.length) return { clarify: `I need ${missing.join(" and ")}. Try: "watch cs.AI every morning at 8".` };
  let hour = Number(time?.[1]);
  const minute = Number(time?.[2] ?? 0);
  const meridiem = time?.[3]?.toLowerCase();
  if (meridiem === "pm" && hour < 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;
  if (!meridiem && /\b(evening|night|afternoon)\b/i.test(input) && hour < 12) hour += 12;
  if (hour > 23 || minute > 59) return { clarify: `"${time?.[0]}" is not a valid time of day.` };
  return { schedule: { id: `sch_${crypto.randomBytes(3).toString("hex")}`, topic, hour, minute, enabled: true, createdAt: new Date().toISOString() } };
}

export const listSchedules = (): Schedule[] => readJson<Schedule[]>(paths.schedules(), []);

export function addSchedule(s: Schedule, actor = "operator"): Schedule[] {
  const next = [...listSchedules(), s];
  writeJson(paths.schedules(), next);
  appendAudit({ actor, action: "add_schedule", target: s.id, decision: "ALLOW", reason: `${s.topic} at ${s.hour}:${String(s.minute).padStart(2, "0")}`, input: s });
  return next;
}

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const state = globalThis as typeof globalThis & { __kodaTicking?: boolean };

/** Runs each enabled schedule at most once per local day, once its time has passed. */
export async function tick(now = new Date()): Promise<string[]> {
  if (state.__kodaTicking || isKilled()) return [];
  state.__kodaTicking = true;
  const ran: string[] = [];
  try {
    // ASSIGNMENT trigger: new inbox files / calendar events are filed and queued (their runs go one at a time).
    await checkAssignments(now);
    ensureFridayBrief(now);
    for (const s of listSchedules()) {
      const due = new Date(now);
      due.setHours(s.hour, s.minute, 0, 0);
      if (!s.enabled || now < due || (s.lastRunAt && sameDay(new Date(s.lastRunAt), now))) continue;
      writeJson(paths.schedules(), listSchedules().map((x) => (x.id === s.id ? { ...x, lastRunAt: now.toISOString() } : x)));
      const summary = await runAgent({ trigger: "schedule", topic: s.topic });
      ran.push(summary.runId);
    }
  } finally {
    state.__kodaTicking = false;
  }
  return ran;
}

const AUTO_PREFIX = "sch_auto_";

/**
 * Replaces the schedules created by the "keep my library up to date" choice (one per topic, same time).
 * If today's time has already passed, the first sweep is tomorrow: picking a time is not a request to run now.
 * Hand-made schedules are left alone. Pass no topics to switch automation off.
 */
export function setAutoSchedules(topics: string[], hour: number, minute: number, now = new Date()): Schedule[] {
  const due = new Date(now);
  due.setHours(hour, minute, 0, 0);
  const lastRunAt = now >= due ? now.toISOString() : undefined;
  const auto: Schedule[] = topics.map((topic) => ({
    id: `${AUTO_PREFIX}${crypto.randomBytes(3).toString("hex")}`, topic, hour, minute, enabled: true, createdAt: now.toISOString(), ...(lastRunAt ? { lastRunAt } : {}),
  }));
  const next = [...listSchedules().filter((s) => !s.id.startsWith(AUTO_PREFIX)), ...auto];
  writeJson(paths.schedules(), next);
  return next;
}
