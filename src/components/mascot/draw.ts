import type { Species } from "./species";

/** One grid dot: normalised position (u, v in [-1, 1]) and its silhouette colour. */
export interface Dot {
  u: number;
  v: number;
  color: string;
}

export interface Ripple {
  u: number;
  v: number;
  age: number;
}

export interface FrameState {
  t: number;
  /** 1 = eyes open, 0 = shut. */
  open: number;
  isHappy: boolean;
  /** Gaze in [-1, 1] on each axis. */
  look: readonly [number, number];
  ripple: Ripple | null;
  isBreathing: boolean;
}

const RIPPLE_SPEED = 2.4;
const RIPPLE_LIFE = 1.1;

export function buildDots(sp: Species, cols: number): Dot[] {
  const dots: Dot[] = [];
  for (let j = 0; j < cols; j++) {
    for (let i = 0; i < cols; i++) {
      const u = ((i + 0.5) / cols) * 2 - 1;
      const v = ((j + 0.5) / cols) * 2 - 1;
      const color = sp.paint(u, v);
      if (color) dots.push({ u, v, color });
    }
  }
  return dots;
}

export const rippleAlive = (r: Ripple | null): boolean => r !== null && r.age < RIPPLE_LIFE;

const pupilRadius = (sp: Species): number => Math.min(sp.eyes.rx, sp.eyes.ry) * 0.52;

/** Recolour (string), hide (null) or keep (undefined) a dot that falls inside an eye. */
function eyeOverlay(d: Dot, sp: Species, f: FrameState, step: number): string | null | undefined {
  const { dx, y, rx, ry } = sp.eyes;
  const pr = pupilRadius(sp);
  const reach = Math.min(rx, ry) - pr;
  for (const ex of [-dx, dx]) {
    const lu = (d.u - ex) / rx;
    const lv = (d.v - y) / ry;
    if (Math.abs(lu) > 1.5 || Math.abs(lv) > 1.5) continue;
    if (f.isHappy) {
      // "^" eyes: an arc band centred below the eye
      const band = Math.abs(Math.hypot(lu, lv - 0.75) - 1) < (step / rx) * 0.62;
      return band && lv < 0.45 ? sp.ink : undefined;
    }
    if (f.open < 0.2) return Math.abs(lv) < (step / ry) * 0.6 && Math.abs(lu) <= 1 ? sp.ink : undefined;
    const e = lu * lu + (lv / f.open) ** 2;
    if (e <= 1) {
      const pu = ex + f.look[0] * reach;
      const pv = y + f.look[1] * reach;
      return Math.hypot(d.u - pu, d.v - pv) < pr + step * 0.4 ? null : sp.eye;
    }
    if (sp.rim && e <= 1.55) return sp.rim;
  }
  return undefined;
}

/** Draws every dot, bucketed by colour so each colour is a single fill. */
export function drawMascot(ctx: CanvasRenderingContext2D, px: number, dots: Dot[], sp: Species, f: FrameState, cols: number): void {
  const step = 2 / cols;
  const toPx = (n: number): number => ((n + 1) / 2) * px;
  const base = (px / cols) * 0.36;
  const buckets = new Map<string, number[]>();
  const add = (color: string, u: number, v: number, r: number): void => {
    const list = buckets.get(color) ?? [];
    list.push(toPx(u), toPx(v), r);
    buckets.set(color, list);
  };

  for (const d of dots) {
    const over = eyeOverlay(d, sp, f, step);
    if (over === null) continue;
    let scale = f.isBreathing ? 1 + 0.07 * Math.sin(f.t * 1.7 - (d.u * d.u + d.v * d.v) * 2.4) : 1;
    if (f.ripple && rippleAlive(f.ripple)) {
      const dist = Math.hypot(d.u - f.ripple.u, d.v - f.ripple.v);
      const wave = Math.exp(-(((dist - f.ripple.age * RIPPLE_SPEED) / 0.16) ** 2));
      scale += 0.6 * wave * (1 - f.ripple.age / RIPPLE_LIFE);
    }
    add(over ?? d.color, d.u, d.v, base * scale);
  }

  if (!f.isHappy && f.open >= 0.2) drawPupils(sp, f, step, base, add);

  ctx.clearRect(0, 0, px, px);
  for (const [color, list] of buckets) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k = 0; k < list.length; k += 3) {
      ctx.moveTo(list[k] + list[k + 2], list[k + 1]);
      ctx.arc(list[k], list[k + 1], list[k + 2], 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

/** Pupils are a small dot cluster that glides off-grid, so gaze moves smoothly; one glint dot on top. */
function drawPupils(sp: Species, f: FrameState, step: number, base: number, add: (c: string, u: number, v: number, r: number) => void): void {
  const { dx, y, rx, ry } = sp.eyes;
  const pr = pupilRadius(sp);
  const reach = Math.min(rx, ry) - pr;
  const k = Math.ceil(pr / step);
  for (const ex of [-dx, dx]) {
    const pu = ex + f.look[0] * reach;
    const pv = y + f.look[1] * reach;
    for (let a = -k; a <= k; a++) {
      for (let b = -k; b <= k; b++) {
        const u = pu + a * step;
        const v = pv + b * step;
        if (Math.hypot(a * step, b * step) > pr) continue;
        if (((u - ex) / rx) ** 2 + ((v - y) / (ry * f.open)) ** 2 > 1) continue;
        add(sp.ink, u, v, base);
      }
    }
    add("#ffffff", pu - pr * 0.35, pv - pr * 0.4, base * 0.55);
  }
}
