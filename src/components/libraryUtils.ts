import type { NoteStatus } from "@/lib/types";

/** Forest / leaf / paper family used for spines and tag accents. */
const SPINE_SHADES = ["#273F2B", "#3E5B43", "#7E8371", "#B7BDA5", "#F2F5EB", "#26A200", "#1B2F1E"];

export const STATUS_COLOR: Record<NoteStatus, string> = {
  unread: "#68EF3F",
  briefed: "#26A200",
  cited: "#7E8371",
};

/** Deterministic 32-bit FNV-1a hash, stable across renders and sessions. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function spineColor(tag: string | undefined): string {
  if (!tag) return SPINE_SHADES[SPINE_SHADES.length - 1];
  return SPINE_SHADES[hashString(tag.toLowerCase()) % SPINE_SHADES.length];
}

/** Relative luminance check so paper/sage spines get forest ink, dark spines get paper text. */
export function isLight(hex: string): boolean {
  const n = parseInt(hex.replace("#", ""), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 140;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/** Obsidian wikilink target -> vault slug: last path segment, lowercase, dashed, no .md. */
export function slugifyTarget(target: string): string {
  const last = target.split("#")[0].split("/").pop() ?? target;
  return last
    .replace(/\.md$/i, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}
