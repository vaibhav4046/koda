/** Morning audio: a Brief-mode podcast script over Daily Curiosity's newest papers. Script only; audio is synthesized when played. */
import type { StudioResult } from "./types";
import { p, readJson, writeJson } from "./fsio";
import { DAILY_ID, getNotebook } from "./notebooks";
import { generateStudio } from "./studio";

export interface DailyAudio {
  createdAt: string;
  slugs: string[];
  minutes: number;
  result: StudioResult;
}

const file = (): string => p(".koda", "daily-audio.json");
const BRIEF_PAPERS = 4;
const WORDS_PER_MINUTE = 150;

export const loadDailyAudio = (): DailyAudio | null => readJson<DailyAudio | null>(file(), null);

export const spokenMinutes = (result: StudioResult): number => {
  const words = (result.script ?? []).reduce((n, l) => n + l.text.split(/\s+/).length, 0);
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
};

/** Returns null when Daily Curiosity has no papers yet. */
export async function generateDailyAudio(signal?: AbortSignal): Promise<DailyAudio | null> {
  const slugs = (getNotebook(DAILY_ID)?.slugs ?? []).slice(0, BRIEF_PAPERS);
  if (!slugs.length) return null;
  const result = await generateStudio("podcast", slugs, signal, "brief");
  const audio: DailyAudio = { createdAt: new Date().toISOString(), slugs, minutes: spokenMinutes(result), result };
  writeJson(file(), audio);
  return audio;
}
