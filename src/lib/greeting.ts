/**
 * Call greetings. Pure (no node: imports). Focused greetings ("talk it through" from a paper, a fresh
 * stack or a notebook) stay to two short sentences and <= 220 chars to protect the ElevenLabs quota;
 * the top-bar greeting is the unchanged morning-sweep opener from composeGreeting.
 */
import { avatarOf } from "./avatars";
import type { AvatarId } from "./avatars";
import type { Deadline, RunSummary } from "./types";
import { composeGreeting, shortTitle, toSpeakable } from "./voice";

export type CallOrigin = "paper" | "stack" | "topbar" | "notebook";

export interface FocusPaper {
  slug: string;
  title: string;
  summary: string;
}

export interface BuildGreetingInput {
  avatar?: string;
  origin?: CallOrigin;
  focus: FocusPaper[];
  lastRun?: RunSummary;
  deadlines: Deadline[];
  /** Only used by the top-bar greeting. */
  filedTitles?: string[];
  libraryCount?: number;
  now?: Date;
}

export const MAX_GREETING_CHARS = 220;
const MAX_TITLE_WORDS = 6;
const MAX_TITLE_CHARS = 60;
const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const count = (n: number): string => NUMBER_WORDS[n] ?? String(n);

/** A sayable paper name: no subtitle, <= 6 words, no brackets, ids, links or markdown. */
export function speakableTitle(title: string): string {
  const clean = title
    .replace(/\bhttps?:\/\/\S+/g, "")
    .replace(/\[[^\]]*\]|\([^)]*\)/g, "")
    .replace(/[[\]#*_`<>{}|\\]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const short = shortTitle(clean).split(/\s+/).slice(0, MAX_TITLE_WORDS).join(" ").replace(/[,;.\s]+$/, "");
  return (short.length > MAX_TITLE_CHARS ? `${short.slice(0, MAX_TITLE_CHARS).replace(/\s+\S*$/, "")}` : short) || "this one";
}

const MAX_SPARK_CHARS = 140;

/** A one-line "spark" for a focus card: the summary's first plain sentence, clipped. */
export function sparkLine(summary: string): string {
  const first = toSpeakable(summary).match(/^[^.!?]+[.!?]?/)?.[0]?.trim() ?? "";
  return first.length > MAX_SPARK_CHARS ? `${first.slice(0, MAX_SPARK_CHARS).replace(/\s+\S*$/, "")}…` : first;
}

const PAPER: Record<AvatarId, (t: string) => string> = {
  otto: (t) => `Otto here, good pick. Want the twenty-second take on why ${t} matters for your work?`,
  bruno: (t) => `Bruno here, that's a lovely pick. Shall I walk you through why ${t} matters for your work?`,
  vera: (t) => `Vera here, good choice. Want the twenty-second version of what ${t} found and why it matters?`,
  nia: (t) => `Nia here, nice pick! Want the twenty-second take on why ${t} matters for your work?`,
};

const STACK: Record<AvatarId, (n: string, t: string) => string> = {
  otto: (n, t) => `Otto here, you saved ${n} papers just now. Start with ${t}, or see how they fit together?`,
  bruno: (n, t) => `Bruno here, you just saved ${n} papers. Shall we start with ${t}, or see how they fit together?`,
  vera: (n, t) => `Vera here, ${n} papers saved just now. Start with ${t}, or compare how they fit together?`,
  nia: (n, t) => `Nia here, ${n} new papers saved, nice! Want to start with ${t}, or see how they fit together?`,
};

function notebookLine(avatar: string | undefined, focus: FocusPaper[], t: string): string {
  const who = avatarOf(avatar);
  const sources = focus.length === 1 ? "one source" : `${count(focus.length)} sources`;
  return `${who.name} here, this notebook has ${sources}, starting with ${t}. ${who.greetingClose}`;
}

function focusedGreeting(input: BuildGreetingInput): string | null {
  const { origin, focus, avatar } = input;
  if (!focus.length || origin === undefined || origin === "topbar") return null;
  const id = avatarOf(avatar).id;
  const t = speakableTitle(focus[0].title);
  if (origin === "notebook") return notebookLine(avatar, focus, t);
  if (origin === "stack" && focus.length > 1) return STACK[id](count(focus.length), t);
  return PAPER[id](t);
}

/** The owl's opening line. Focused origins talk about the chosen papers; otherwise the real morning sweep. */
export function buildGreeting(input: BuildGreetingInput): string {
  const focused = focusedGreeting(input);
  if (focused) return focused.length > MAX_GREETING_CHARS ? focused.slice(0, MAX_GREETING_CHARS).replace(/\s+\S*$/, "?") : focused;
  return composeGreeting({
    lastRun: input.lastRun,
    filedTitles: input.filedTitles ?? [],
    deadlines: input.deadlines,
    libraryCount: input.libraryCount ?? 0,
    now: input.now,
    avatar: input.avatar,
  });
}
