/** Pure parsing for posted assignments: title, due date (never guessed), topic keywords, and .ics VEVENTs. */
import { tokenize } from "../context/bm25";

export interface ParsedAssignment { title: string; due: string | null; topic: string; keywords: string[]; clarify: string | null }

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const MONTH_WORDS = /^(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)$/;
/** Lines that state a deadline; dates elsewhere (lecture dates, reading lists) are not due dates. */
const DUE_LINE = /\b(due|deadline|closes|submit|submission|hand[\s-]?in|turn[\s-]?in|by)\b/i;
const GENERIC = new Set(["assignment", "due", "essay", "report", "problem", "set", "submit", "submission", "words", "word", "week", "weeks",
  "deadline", "page", "pages", "pdf", "read", "write", "include", "least", "your", "please", "course", "students", "marks", "grade", "task",
  "friday", "monday", "tuesday", "wednesday", "thursday", "saturday", "sunday", "days", "day", "brief", "title", "topic", "length"]);

/** Local calendar date as YYYY-MM-DD. */
export const isoDay = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function validDate(y: number, m: number, d: number): Date | null {
  const out = new Date(y, m, d);
  return out.getFullYear() === y && out.getMonth() === m && out.getDate() === d ? out : null;
}

/** "5 Dec" / "Dec 5" without a year: the next such date on or after the posted day. */
function withYear(month: number, day: number, year: number | undefined, posted: Date): Date | null {
  if (year) return validDate(year, month, day);
  const same = validDate(posted.getFullYear(), month, day);
  if (same && same >= addDays(posted, 0)) return same;
  return validDate(posted.getFullYear() + 1, month, day);
}

const monthIndex = (name: string): number => MONTHS.indexOf(name.slice(0, 3).toLowerCase());

function absoluteDate(line: string, posted: Date): Date | null {
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(line);
  if (iso) return validDate(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  const dm = /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?:,?\s+(\d{4}))?\b/i.exec(line);
  if (dm) return withYear(monthIndex(dm[2]), Number(dm[1]), dm[3] ? Number(dm[3]) : undefined, posted);
  const md = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/i.exec(line);
  if (md) return withYear(monthIndex(md[1]), Number(md[2]), md[3] ? Number(md[3]) : undefined, posted);
  return null;
}

function relativeDate(line: string, posted: Date): Date | null {
  const base = addDays(posted, 0);
  if (/\btomorrow\b/i.test(line)) return addDays(base, 1);
  const inN = /\b(?:in|within)\s+(\d{1,2}|one|two|three|four)\s+(day|week)s?\b/i.exec(line);
  if (inN) {
    const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4 };
    const n = words[inN[1].toLowerCase()] ?? Number(inN[1]);
    return addDays(base, inN[2].toLowerCase() === "week" ? n * 7 : n);
  }
  const wd = new RegExp(`\\b(next\\s+)?(${WEEKDAYS.join("|")})\\b`, "i").exec(line);
  if (wd) {
    const target = WEEKDAYS.indexOf(wd[2].toLowerCase());
    // Strictly after the posted day: "due Friday" posted on a Friday means next Friday.
    const ahead = ((target - base.getDay() + 7) % 7) || 7;
    return addDays(base, ahead);
  }
  return null;
}

/** Every distinct due date stated on deadline-bearing lines, in order of appearance. */
export function parseDueDates(text: string, posted: Date): string[] {
  const out: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!DUE_LINE.test(line)) continue;
    const d = absoluteDate(line, posted) ?? relativeDate(line, posted);
    if (d && !out.includes(isoDay(d))) out.push(isoDay(d));
  }
  return out;
}

/** Due date from deadline-bearing lines only; null means "ask the user", never a guess (none found, or conflicting dates). */
export function parseDue(text: string, posted: Date): string | null {
  const dates = parseDueDates(text, posted);
  return dates.length === 1 ? dates[0] : null;
}

/** Clarify prompt when the text states more than one due date; null when there is no conflict. */
export function dueConflict(dates: string[]): string | null {
  return dates.length > 1 ? `Found ${dates.length} different due dates: ${dates.join(", ")}; which is right?` : null;
}

export function parseTitle(text: string, fallback: string): string {
  const fm = /^---[\s\S]*?\btitle:\s*["']?([^"'\n]+)["']?[\s\S]*?---/.exec(text);
  const heading = /^#{1,3}\s+(.+)$/m.exec(text);
  const firstLine = text.split(/\r?\n/).map((l) => l.trim()).find((l) => l && l !== "---");
  return (fm?.[1] ?? heading?.[1] ?? firstLine ?? fallback).replace(/^title:\s*/i, "").trim().slice(0, 100) || fallback;
}

/** An explicit "Topic:" line wins; otherwise the most frequent non-generic terms. */
export function parseTopic(text: string, title: string): { topic: string; keywords: string[] } {
  const explicit = /^\s*(?:topic|subject|area)\s*:\s*(.+)$/im.exec(text)?.[1]?.trim();
  const counts = new Map<string, number>();
  for (const t of tokenize(`${title} ${title} ${text}`)) {
    if (GENERIC.has(t) || /^\d+$/.test(t) || MONTH_WORDS.test(t)) continue;
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const keywords = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t]) => t);
  return { topic: explicit ?? keywords.slice(0, 3).join(" "), keywords };
}

export function parseAssignment(text: string, posted: Date, fallbackTitle: string): ParsedAssignment {
  const title = parseTitle(text, fallbackTitle);
  const dates = parseDueDates(`${title}\n${text}`, posted);
  return { title, due: dates.length === 1 ? dates[0] : null, clarify: dueConflict(dates), ...parseTopic(text, title) };
}

export interface IcsEvent { uid: string; summary: string; description: string; due: string | null; stamp: string | null }

const ASSIGNMENT_RE = /\b(assignment|due|essay|report|problem\s*set|homework)\b/i;

function icsDate(v: string | undefined): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(v ?? "");
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** Minimal RFC 5545 reader: unfolds lines, reads VEVENT SUMMARY/DESCRIPTION/DUE/DTSTART/UID; keeps assignment-like events. */
export function parseIcs(text: string): IcsEvent[] {
  const lines = text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const out: IcsEvent[] = [];
  let cur: Record<string, string> | null = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") cur = {};
    else if (line === "END:VEVENT" && cur) {
      const summary = cur.SUMMARY ?? "";
      const description = (cur.DESCRIPTION ?? "").replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
      if (ASSIGNMENT_RE.test(`${summary} ${description}`)) {
        out.push({ uid: cur.UID ?? `${summary}-${cur.DTSTART ?? ""}`, summary, description, due: icsDate(cur.DUE ?? cur.DTSTART), stamp: icsDate(cur.DTSTAMP) });
      }
      cur = null;
    } else if (cur) {
      const m = /^([A-Z-]+)(?:;[^:]*)?:(.*)$/.exec(line);
      if (m) cur[m[1]] = m[2];
    }
  }
  return out;
}


