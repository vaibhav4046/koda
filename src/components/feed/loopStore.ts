/** localStorage side of the learning loop (seen-set, last visit, activity). Every access is try/catch'd. */
import { localDate } from "@/lib/feed/dailyStack";
import { addSeen, record, restoreActivity, type Activity, type ActivityEvent } from "@/lib/feed/loop";

const SEEN_KEY = "koda.loop.seen";
const VISIT_KEY = "koda.loop.lastVisitAt";
const ACTIVITY_KEY = "koda.loop.activity";
/** Fired on window after any write so the Home header and stories row re-read. */
export const LOOP_EVENT = "koda:loop";

function read(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: the loop still works for this visit */
  }
  window.dispatchEvent(new Event(LOOP_EVENT));
}

export function readSeen(): string[] {
  const raw = read(SEEN_KEY);
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
}

export function markSeen(ids: readonly string[]): void {
  const prev = readSeen();
  if (ids.every((id) => prev.includes(id))) return;
  write(SEEN_KEY, addSeen(prev, ids));
}

export function readLastVisit(): string | null {
  const raw = read(VISIT_KEY);
  return typeof raw === "string" ? raw : null;
}

export const writeLastVisit = (at = new Date()): void => write(VISIT_KEY, at.toISOString());

export const readActivity = (): Activity => restoreActivity(read(ACTIVITY_KEY));

export const recordActivity = (event: ActivityEvent): void => write(ACTIVITY_KEY, record(readActivity(), event, localDate()));
