import type { NoteStatus } from "@/lib/types";

/** Cobalt / ice-cyan family used for spines and tag accents. */
const SPINE_SHADES = ["#1D4ED8", "#2563EB", "#1E40AF", "#0EA5E9", "#38BDF8", "#0369A1", "#334155"];

export const STATUS_COLOR: Record<NoteStatus, string> = {
  unread: "#38BDF8",
  briefed: "#2563EB",
  cited: "#F8FAFC",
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
