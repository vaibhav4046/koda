/** Generative cover art for papers: deterministic per id, family motif + key-number typography. */
import { FAMILY_LABEL, classifyFamily, type Family } from "./family";
import { extractKeyNumber } from "./keyNumber";
import { MOTIFS } from "./motifs2";
import { colorsFor, seeded, type CoverColors, type Variant } from "./palette";

export { coverColors, type CoverColors, type Variant } from "./palette";
export { classifyFamily, type Family } from "./family";
export { extractKeyNumber, keyNumberText, type KeyNumber } from "./keyNumber";

export interface CoverInput {
  id: string;
  title: string;
  abstract?: string;
  summary?: string;
  tags?: readonly string[];
  source?: string;
  publishedAt?: string;
  variant?: Variant;
}

export interface CoverHero {
  value: string;
  /** Unit or metric beside a number; empty for a monogram. */
  label: string;
  isNumber: boolean;
}

export interface CoverSpec {
  family: Family;
  familyLabel: string;
  colors: CoverColors;
  /** Inner markup for <svg viewBox="0 0 100 100">: numbers and palette hex only, never paper text. */
  svg: string;
  hero: CoverHero;
  title: string;
  micro: string;
}

const SOURCE_LABEL: Record<string, string> = {
  huggingface: "HF Papers",
  arxiv: "arXiv",
  openalex: "OpenAlex",
  snapshot: "Snapshot",
  upload: "Upload",
  keenable: "Keenable",
};

const STOP = new Set("a an and are as at by for from in is of on or the to via with we our your towards toward using all you need how what why when can do does".split(" "));
const MAX_WORDS = 6;
const MAX_MONO = 10;

const words = (s: string): string[] => s.split(/\s+/).filter(Boolean);

/** "Mamba: Linear-Time Sequence Modeling" -> "Mamba"; long titles are cut to six words. */
export function shortTitle(title: string): string {
  const head = title.split(/:\s/)[0].trim() || title.trim();
  const w = words(head);
  return w.length > MAX_WORDS ? `${w.slice(0, MAX_WORDS).join(" ")}…` : head;
}

/** The title's key term: a lone pre-colon name, else an acronym-like word, else the longest content word. */
export function keyTerm(title: string): string {
  const head = title.split(/:\s/)[0].trim();
  const clean = (w: string): string => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  const hw = words(head).map(clean).filter(Boolean);
  if (hw.length === 1) {
    const name = hw[0].length <= MAX_MONO ? hw[0] : hw[0].split("-")[0];
    return name.length <= MAX_MONO ? name : name.slice(0, 2);
  }
  const all = words(title).map(clean).filter(Boolean);
  const acronym = all.find((w) => w.length >= 2 && /^[\p{L}\d]+$/u.test(w) && /.(\p{Lu}|\d)/u.test(w));
  if (acronym) return acronym.slice(0, MAX_MONO);
  const content = hw.filter((w) => !STOP.has(w.toLowerCase()));
  const fits = content.filter((w) => w.length <= MAX_MONO);
  if (fits.length) return fits.reduce((a, b) => (b.length > a.length ? b : a));
  // Only long compound words left: their initials, "Retrieval-Augmented Generation" -> "RAG".
  const initials = content.flatMap((w) => w.split("-")).filter(Boolean).map((w) => w[0].toUpperCase());
  return initials.slice(0, 3).join("") || title.slice(0, 2);
}

function microLabel(source: string | undefined, publishedAt: string | undefined): string {
  const year = publishedAt ? new Date(publishedAt).getUTCFullYear() : NaN;
  const src = source ? (SOURCE_LABEL[source] ?? source) : "";
  return [src, Number.isFinite(year) ? String(year) : ""].filter(Boolean).join(" · ");
}

export function buildCover(input: CoverInput): CoverSpec {
  const family = classifyFamily(input);
  const colors = colorsFor(family, input.variant ?? "default", input.id);
  const svg = MOTIFS[family](seeded(`${input.id}:${family}`), colors);
  const key = extractKeyNumber(input.title, input.summary, input.abstract);
  const hero: CoverHero = key ? { value: key.value, label: key.label, isNumber: true } : { value: keyTerm(input.title), label: "", isNumber: false };
  let title = shortTitle(input.title);
  // A monogram that repeats the short title says nothing twice: show the subtitle instead.
  if (!hero.isNumber && title.toLowerCase() === hero.value.toLowerCase()) {
    const sub = input.title.split(/:\s/).slice(1).join(": ");
    if (sub) title = shortTitle(sub);
  }
  return { family, familyLabel: FAMILY_LABEL[family], colors, svg, hero, title, micro: microLabel(input.source, input.publishedAt) };
}
