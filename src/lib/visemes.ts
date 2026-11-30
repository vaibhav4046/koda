/**
 * Lip-sync: letters -> 9 mouth shapes (visemes), timed cues from ElevenLabs character alignment,
 * and a lookup by playback time. Pure (no node: imports) so the browser and /api/tts share it.
 */

export type Viseme = "rest" | "A" | "E" | "I" | "O" | "U" | "MBP" | "FV" | "L";
export interface VisemeCue { t: number; v: Viseme }

export interface Alignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

/** Mouth geometry per viseme: jaw open, lip width (spread), lip rounding; teeth/tongue hints for the drawing. */
export interface VisemeShape { open: number; wide: number; round: number; teeth?: boolean; tongue?: boolean }

export const VISEME_SHAPE: Record<Viseme, VisemeShape> = {
  rest: { open: 0, wide: 0.5, round: 0.1 },
  A: { open: 1, wide: 0.7, round: 0.1, teeth: true },
  E: { open: 0.5, wide: 0.95, round: 0, teeth: true },
  I: { open: 0.3, wide: 0.85, round: 0, teeth: true },
  O: { open: 0.8, wide: 0.35, round: 0.8 },
  U: { open: 0.35, wide: 0.2, round: 1 },
  MBP: { open: 0, wide: 0.55, round: 0.15 },
  FV: { open: 0.15, wide: 0.7, round: 0, teeth: true },
  L: { open: 0.45, wide: 0.6, round: 0.05, tongue: true },
};

const DIGRAPHS: Record<string, Viseme> = { th: "L", sh: "U", ch: "U", oo: "U", ee: "E", ph: "FV", wh: "U" };
const LETTERS: Record<string, Viseme> = {
  a: "A", e: "E", i: "I", y: "I", o: "O", u: "U", w: "U", q: "U",
  m: "MBP", b: "MBP", p: "MBP", f: "FV", v: "FV",
  l: "L", t: "L", d: "L", n: "L",
  c: "I", g: "I", j: "I", k: "I", s: "I", x: "I", z: "I", h: "E", r: "E",
};
const PAUSE = /[.,!?;:—–-]/;

/**
 * Viseme for the letter at index i (looks one letter ahead for digraphs like "th", "oo").
 * Returns null for characters that should not change the mouth (spaces, apostrophes, digits).
 */
export function charViseme(chars: readonly string[], i: number): Viseme | null {
  const c = (chars[i] ?? "").toLowerCase();
  if (PAUSE.test(c)) return "rest";
  const pair = c + (chars[i + 1] ?? "").toLowerCase();
  return DIGRAPHS[pair] ?? LETTERS[c] ?? null;
}

/** Timed cues from per-character alignment: repeats are merged, pauses close the mouth, the clip ends at rest. */
export function visemesFromAlignment(a: Alignment): VisemeCue[] {
  const cues: VisemeCue[] = [];
  const { characters: chars, character_start_times_seconds: starts, character_end_times_seconds: ends } = a;
  for (let i = 0; i < chars.length; i++) {
    const v = charViseme(chars, i);
    if (!v || cues.at(-1)?.v === v) continue;
    cues.push({ t: Math.round((starts[i] ?? 0) * 1000) / 1000, v });
  }
  const end = ends.at(-1);
  if (end !== undefined && cues.at(-1)?.v !== "rest") cues.push({ t: Math.round(end * 1000) / 1000, v: "rest" });
  return cues;
}

/** Spreads one word's letters evenly over its spoken duration (browser speech gives word timing only). */
export function visemesForWord(word: string, start: number, duration: number): VisemeCue[] {
  const chars = [...word];
  const step = duration / Math.max(1, chars.length);
  return visemesFromAlignment({
    characters: chars,
    character_start_times_seconds: chars.map((_, i) => start + i * step),
    character_end_times_seconds: chars.map((_, i) => start + (i + 1) * step),
  });
}

/** The viseme active at time t (seconds); before the first cue the mouth rests. */
export function visemeAt(cues: readonly VisemeCue[], t: number): Viseme {
  let lo = 0;
  let hi = cues.length - 1;
  let hit: Viseme = "rest";
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cues[mid].t <= t) {
      hit = cues[mid].v;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return hit;
}
