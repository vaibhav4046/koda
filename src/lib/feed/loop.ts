/**
 * The healthy "something new since last time" loop: a capped seen-set, the "N new since …" label,
 * and a gentle learning streak from local daily activity. Pure: the caller persists to localStorage.
 */
import { localDate } from "./dailyStack";

export const SEEN_CAP = 2000;
const DAY_MS = 86_400_000;

/** Appends ids (deduped, newest last) and keeps only the newest `cap`. */
export function addSeen(seen: readonly string[], ids: readonly string[], cap = SEEN_CAP): string[] {
  const fresh = ids.filter((id) => id.length > 0);
  if (fresh.length === 0) return [...seen];
  const drop = new Set(fresh);
  const next = [...seen.filter((id) => !drop.has(id)), ...new Set(fresh)];
  return next.length > cap ? next.slice(next.length - cap) : next;
}

/** Items not yet seen, deduped by id, order kept. */
export function unseen<T extends { id: string }>(items: readonly T[], seen: ReadonlySet<string>): T[] {
  const out = new Map<string, T>();
  for (const i of items) if (!seen.has(i.id) && !out.has(i.id)) out.set(i.id, i);
  return [...out.values()];
}

/** "this morning" / "this afternoon" / "earlier today" / "yesterday" / "Mon" / "your last visit". */
export function sinceLabel(lastVisitAt: string | null, now = new Date()): string {
  if (!lastVisitAt) return "your last visit";
  const then = new Date(lastVisitAt);
  if (Number.isNaN(then.getTime()) || then > now) return "your last visit";
  if (localDate(then) === localDate(now)) {
    const h = then.getHours();
    return h < 12 ? "this morning" : h < 18 ? "this afternoon" : "earlier today";
  }
  if (localDate(then) === localDate(new Date(now.getTime() - DAY_MS))) return "yesterday";
  if (now.getTime() - then.getTime() < 6 * DAY_MS) return then.toLocaleDateString("en-US", { weekday: "long" });
  return "your last visit";
}

export interface LikedRef { id: string; title: string; spark: string }
export interface DayActivity { cards: number; saved: number; liked: LikedRef[] }
export type Activity = Record<string, DayActivity>;
export type ActivityEvent = { kind: "card" } | { kind: "save" } | { kind: "like"; item: LikedRef };

const KEEP_DAYS = 60;
const emptyDay = (): DayActivity => ({ cards: 0, saved: 0, liked: [] });

/** Returns a new activity log with the event counted on `date`; days older than 60 are dropped. */
export function record(log: Activity, event: ActivityEvent, date: string): Activity {
  const day = log[date] ?? emptyDay();
  const next: DayActivity =
    event.kind === "card" ? { ...day, cards: day.cards + 1 }
    : event.kind === "save" ? { ...day, saved: day.saved + 1 }
    : { ...day, liked: [...day.liked.filter((l) => l.id !== event.item.id), event.item].slice(-20) };
  const kept = Object.keys(log).sort().slice(-KEEP_DAYS).filter((d) => d !== date);
  return { ...Object.fromEntries(kept.map((d) => [d, log[d]])), [date]: next };
}

/** Validates stored JSON into an activity log; garbage becomes {}. */
export function restoreActivity(raw: unknown): Activity {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const out: Activity = {};
  for (const [date, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || typeof v !== "object" || v === null) continue;
    const d = v as Record<string, unknown>;
    const liked = Array.isArray(d.liked)
      ? d.liked.filter((l): l is LikedRef => typeof l === "object" && l !== null && typeof (l as LikedRef).id === "string" && typeof (l as LikedRef).title === "string" && typeof (l as LikedRef).spark === "string")
      : [];
    out[date] = { cards: typeof d.cards === "number" ? d.cards : 0, saved: typeof d.saved === "number" ? d.saved : 0, liked };
  }
  return out;
}

const isActive = (d: DayActivity | undefined) => !!d && (d.cards > 0 || d.saved > 0 || d.liked.length > 0);

/** Shifts a YYYY-MM-DD local date by whole days (DST-safe: works on calendar fields). */
export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

/**
 * Consecutive active days ending today. Gentle: if today has no activity yet, the streak through
 * yesterday still counts (it only breaks after a whole missed day).
 */
export function streak(log: Activity, today: string): number {
  let day = isActive(log[today]) ? today : shiftDate(today, -1);
  let n = 0;
  while (isActive(log[day])) {
    n += 1;
    day = shiftDate(day, -1);
  }
  return n;
}

/** Things liked 1–8 days ago (newest first), for the recall card. */
export function likedLastWeek(log: Activity, today: string): LikedRef[] {
  const out: LikedRef[] = [];
  for (let back = 1; back <= 8; back++) out.push(...[...(log[shiftDate(today, -back)]?.liked ?? [])].reverse());
  return out;
}

/** "3-day learning streak · 14 cards today · 2 saved" (parts with zero are left out, except cards). */
export function progressLine(log: Activity, today: string): string {
  const s = streak(log, today);
  const day = log[today] ?? emptyDay();
  const parts = [s > 0 ? `${s}-day learning streak` : "", `${day.cards} card${day.cards === 1 ? "" : "s"} today`, day.saved > 0 ? `${day.saved} saved` : ""];
  return parts.filter(Boolean).join(" · ");
}
