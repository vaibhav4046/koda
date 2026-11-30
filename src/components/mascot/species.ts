import type { AvatarId } from "@/lib/avatars";

/**
 * Dot-matrix silhouettes. Each species paints a colour (or nothing) for a point in a [-1, 1] square
 * (v grows downward) and places two eyes. Palettes come from src/components/avatars/characters.tsx;
 * "koda" is the house sprout in the app's leaf greens.
 */
export type MascotVariant = "koda" | AvatarId;

export interface Species {
  paint: (u: number, v: number) => string | null;
  eyes: { dx: number; y: number; rx: number; ry: number };
  eye: string;
  ink: string;
  rim?: string;
}

const ell = (u: number, v: number, cx: number, cy: number, rx: number, ry: number): boolean =>
  ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;

/** Rotated ellipse, for leaves. */
const rell = (u: number, v: number, cx: number, cy: number, rx: number, ry: number, a: number): boolean => {
  const du = u - cx;
  const dv = v - cy;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return ((du * c + dv * s) / rx) ** 2 + ((-du * s + dv * c) / ry) ** 2 <= 1;
};

const tri = (u: number, v: number, a: [number, number], b: [number, number], c: [number, number]): boolean => {
  const side = (p: [number, number], q: [number, number]) => (u - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (v - q[1]);
  const d1 = side(a, b);
  const d2 = side(b, c);
  const d3 = side(c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

/** Left/right mirror helper: tests the shape at |u|. */
const both = (u: number, test: (au: number) => boolean): boolean => test(Math.abs(u));

const koda: Species = {
  paint(u, v) {
    if (rell(u, v, -0.2, -0.66, 0.22, 0.09, -0.5) || rell(u, v, 0.2, -0.74, 0.22, 0.09, 0.5)) return "#68ef3f";
    if (Math.abs(u) < 0.035 && v > -0.7 && v < -0.36) return "#32d200";
    if (!ell(u, v, 0, 0.2, 0.74, 0.62)) return null;
    if (both(u, (au) => ell(au, v, 0.5, 0.44, 0.09, 0.07))) return "#68ef3f";
    return v < -0.05 ? "#32d200" : "#26a200";
  },
  eyes: { dx: 0.27, y: 0.14, rx: 0.16, ry: 0.18 },
  eye: "#f2f5eb",
  ink: "#122314",
};

const otto: Species = {
  paint(u, v) {
    if (both(u, (au) => tri(au, v, [0.66, -0.12], [0.22, -0.34], [0.62, -0.82]))) return "#7d5f46";
    if (!ell(u, v, 0, 0.22, 0.74, 0.66)) return null;
    if (tri(u, v, [-0.08, 0.32], [0.08, 0.32], [0, 0.5])) return "#e2a548";
    if (both(u, (au) => ell(au, v, 0.27, 0.15, 0.27, 0.27))) return "#efe2cc";
    return v > 0.55 ? "#7d5f46" : "#9b7a5c";
  },
  eyes: { dx: 0.27, y: 0.15, rx: 0.16, ry: 0.17 },
  eye: "#e2a548",
  ink: "#1b1410",
};

const bruno: Species = {
  paint(u, v) {
    if (both(u, (au) => ell(au, v, 0.52, -0.36, 0.1, 0.1))) return "#c99a77";
    if (both(u, (au) => ell(au, v, 0.52, -0.36, 0.21, 0.21))) return "#8b5a3c";
    if (!ell(u, v, 0, 0.22, 0.76, 0.64)) return null;
    if (ell(u, v, 0, 0.39, 0.1, 0.065)) return "#3a2620";
    if (ell(u, v, 0, 0.47, 0.28, 0.2)) return "#e8d0b0";
    return "#8b5a3c";
  },
  eyes: { dx: 0.28, y: 0.1, rx: 0.12, ry: 0.13 },
  eye: "#f2f0ea",
  ink: "#3a2620",
};

const vera: Species = {
  paint(u, v) {
    const ear = both(u, (au) => tri(au, v, [0.68, -0.02], [0.16, -0.3], [0.6, -0.92]));
    if (ear) return v < -0.62 ? "#3a2a22" : "#d9773a";
    const head = ell(u, v, 0, 0.18, 0.76, 0.58) || tri(u, v, [-0.5, 0.5], [0.5, 0.5], [0, 0.9]);
    if (!head) return null;
    if (ell(u, v, 0, 0.5, 0.07, 0.05)) return "#2e211b";
    if (ell(u, v, 0, 0.6, 0.2, 0.2)) return "#f6ecdf";
    if (v > 0.3 && Math.abs(u) > 0.14) return "#f3e4cf";
    return "#d9773a";
  },
  eyes: { dx: 0.28, y: 0.12, rx: 0.14, ry: 0.13 },
  eye: "#f3eadb",
  ink: "#2e211b",
};

const nia: Species = {
  paint(u, v) {
    if (both(u, (au) => ell(au, v, 0.25, -0.55, 0.06, 0.32))) return "#eab3ad";
    if (both(u, (au) => ell(au, v, 0.25, -0.55, 0.14, 0.42))) return "#e4d8ca";
    if (!ell(u, v, 0, 0.34, 0.72, 0.58)) return null;
    if (ell(u, v, 0, 0.52, 0.065, 0.045)) return "#d98b8f";
    if (ell(u, v, 0, 0.6, 0.22, 0.15)) return "#f8f1e8";
    if (both(u, (au) => ell(au, v, 0.48, 0.5, 0.08, 0.06))) return "#eab3ad";
    return "#e4d8ca";
  },
  eyes: { dx: 0.28, y: 0.26, rx: 0.14, ry: 0.15 },
  eye: "#fbf7ef",
  ink: "#2b2f2c",
  rim: "#8f8377",
};

export const SPECIES: Record<MascotVariant, Species> = { koda, otto, bruno, vera, nia };
