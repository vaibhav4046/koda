import { classifyFamily, type Family, type FamilyInput } from "./family";

/** Stable 32-bit FNV-1a hash of a string. */
export function hashId(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export type Rand = () => number;

/** mulberry32: tiny, fast, good enough for art. Same seed, same sequence. */
export function seeded(id: string): Rand {
  let a = hashId(id);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Variant = "default" | "gem" | "inverted";

export interface CoverColors {
  family: Family;
  variant: Variant;
  /** Cover ground. */
  bg: string;
  /** Motif strokes. */
  ink: string;
  /** Quiet motif fill / secondary strokes. */
  soft: string;
  /** The one neon accent. */
  accent: string;
  /** Title + hero type. */
  text: string;
  /** Micro labels (>= 4.5:1 on bg). */
  muted: string;
}

/** Each family sits on its own shade of the forest, so a grid reads as a series, not a wall of one green. */
const GROUND: Record<Family, string> = {
  agents: "#273f2b",
  retrieval: "#1b2f1e",
  memory: "#34503a",
  inference: "#0f1b11",
  evaluation: "#4a4f3f",
  reasoning: "#2f4a34",
  vision: "#060a06",
  other: "#30322a",
};

const NEON = ["#68ef3f", "#9cff57", "#3dff9a", "#d0ff3a"];

export interface ColorInput extends FamilyInput {
  id: string;
  variant?: Variant;
}

export function colorsFor(family: Family, variant: Variant, id: string): CoverColors {
  if (variant === "gem") {
    return { family, variant, bg: "#f2f5eb", ink: "#3e5b43", soft: "#b7bda5", accent: "#32d200", text: "#122314", muted: "#4a5040" };
  }
  if (variant === "inverted") {
    return { family, variant, bg: "#68ef3f", ink: "#122314", soft: "#3e9a26", accent: "#f2f5eb", text: "#0b160c", muted: "#1b2f1e" };
  }
  const accent = NEON[hashId(`${id}:accent`) % NEON.length];
  return { family, variant, bg: GROUND[family], ink: "#b7bda5", soft: "#6f7763", accent, text: "#ffffff", muted: "#d4d9c4" };
}

/** Cover palette for a paper, exported so the 3D library spines can match their covers. */
export function coverColors(paper: ColorInput): CoverColors {
  return colorsFor(classifyFamily(paper), paper.variant ?? "default", paper.id);
}
