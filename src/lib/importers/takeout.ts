/** Google Takeout YouTube watch-history.json -> science/tech topics, recency-weighted (half-life 180 days). */
import { summarise, type ImportItem, type ParsedImport } from "./topics";

interface WatchEntry { title?: unknown; titleUrl?: unknown; time?: unknown }

const HALF_LIFE_DAYS = 180;
const DAY = 86_400_000;
const SCIENCE_TECH = new RegExp(
  "\\b(ai|a\\.i\\.|ml|machine learning|deep learning|neural|llms?|gpt|transformers?|attention|diffusion|cuda|gpus?|nvidia|pytorch|tensorflow|jax|" +
    "python|rust|c\\+\\+|programming|coding|algorithms?|compilers?|kernels?|databases?|linux|distributed|inference|agents?|rag|retrieval|embeddings?|" +
    "math|mathematics|calculus|linear algebra|statistics|probability|physics|quantum|chemistry|biology|neuroscience|science|research|" +
    "robotics?|engineering|computer|software|hardware|chips?|semiconductor|reinforcement|optimization|benchmark)\\b",
  "i",
);

/** Throws on input that is not a Takeout-style JSON array. */
export function parseTakeout(json: string, now = Date.now()): ParsedImport {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error("watch-history.json is not valid JSON");
  }
  if (!Array.isArray(raw)) throw new Error("expected a JSON array of watch entries (Google Takeout format)");
  const entries = raw.filter((e): e is WatchEntry => typeof e === "object" && e !== null);
  const items: ImportItem[] = entries.flatMap((e) => {
    if (typeof e.title !== "string") return [];
    const title = e.title.replace(/^Watched\s+/i, "").trim();
    if (!title || /^https?:\/\//.test(title) || !SCIENCE_TECH.test(title)) return [];
    const at = typeof e.time === "string" ? Date.parse(e.time) : Number.NaN;
    const ageDays = Number.isNaN(at) ? HALF_LIFE_DAYS : Math.max(0, (now - at) / DAY);
    return [{ text: title, weight: 0.5 ** (ageDays / HALF_LIFE_DAYS) }];
  });
  return summarise("takeout", entries.length, items);
}
