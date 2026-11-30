"use client";

import { useEffect, useRef } from "react";
import { buildDots, drawMascot, rippleAlive, type Ripple } from "./draw";
import { SPECIES, type MascotVariant } from "./species";
import s from "./Mascot.module.css";

export const MASCOT_LOOK_EVENT = "koda:mascot-look";
interface LookDetail {
  x: number;
  y: number;
}

/** Ask every mascot on the page to glance at a point (client coords), e.g. when new content appears. */
export function lookAt(x: number, y: number): void {
  window.dispatchEvent(new CustomEvent<LookDetail>(MASCOT_LOOK_EVENT, { detail: { x, y } }));
}

interface Props {
  variant?: MascotVariant;
  /** CSS width in px; the canvas is square and shrinks to fit its container. */
  size?: number;
  /** Dots per row. */
  density?: number;
  /** Accessible name. Omit for decorative use (hidden from assistive tech). */
  label?: string;
  className?: string;
}

const CTA_SELECTOR = "a.btn, button.btn, [data-cta]";
const HOST_SELECTOR = "[data-mascot-host]";
const IDLE_AFTER_MS = 4000;
const GLANCE_MS = 1600;
const BLINK_MS = 170;
const nextBlink = (now: number): number => now + 2400 + Math.random() * 4600;

/**
 * Dot-matrix character on a 2D canvas. Pupils follow the cursor (idle drift on touch), blinks at random,
 * goes "^ ^" while a CTA or its host card is hovered, glances at new content, breathes, ripples on click.
 * Reduced motion: static dots, centred eyes, an occasional blink. Pauses offscreen and in hidden tabs.
 */
export default function DotMascot({ variant = "koda", size = 160, density = 30, label, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const sp = SPECIES[variant];
    const dots = buildDots(sp, density);
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const t0 = performance.now();
    const look: [number, number] = [0, 0];
    const target: [number, number] = [0, 0];
    let px = 0;
    let raf = 0;
    let last = t0;
    let isVisible = false;
    let isHappy = false;
    let pointer: LookDetail | null = null;
    let lastMove = 0;
    let glance: (LookDetail & { until: number }) | null = null;
    let blinkAt = nextBlink(t0);
    let blinkStart = -1;
    let ripple: Ripple | null = null;

    const aim = (p: LookDetail): void => {
      const r = canvas.getBoundingClientRect();
      const dx = p.x - (r.left + r.width / 2);
      const dy = p.y - (r.top + r.height * 0.55);
      const dist = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, dist / (r.width * 1.2));
      target[0] = (dx / dist) * m;
      target[1] = (dy / dist) * m;
    };

    const openness = (now: number): number => {
      if (blinkStart < 0) return 1;
      const p = (now - blinkStart) / BLINK_MS;
      if (p < 1) return Math.abs(1 - 2 * p);
      blinkStart = -1;
      blinkAt = nextBlink(now);
      return 1;
    };

    const frame = (now: number): void => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!isReduced) {
        if (glance && now < glance.until) aim(glance);
        else if (pointer && !isCoarse && now - lastMove < IDLE_AFTER_MS) aim(pointer);
        else {
          const t = now / 1000;
          target[0] = Math.sin(t * 0.45) * 0.7;
          target[1] = Math.sin(t * 0.31 + 1.3) * 0.45;
        }
        const k = 1 - Math.exp(-dt * 10);
        look[0] += (target[0] - look[0]) * k;
        look[1] += (target[1] - look[1]) * k;
      }
      if (blinkStart < 0 && now >= blinkAt) blinkStart = now;
      ripple = ripple && rippleAlive(ripple) ? { ...ripple, age: ripple.age + dt } : null;
      const state = { t: (now - t0) / 1000, open: openness(now), isHappy, look, ripple, isBreathing: !isReduced };
      if (px > 0) drawMascot(ctx, px, dots, sp, state, density);
    };

    const loop = (now: number): void => {
      frame(now);
      const keepGoing = isVisible && !document.hidden && (!isReduced || blinkStart >= 0);
      raf = keepGoing ? requestAnimationFrame(loop) : 0;
    };
    const start = (): void => {
      if (raf || !isVisible) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      px = canvas.clientWidth;
      canvas.width = Math.round(px * dpr);
      canvas.height = Math.round(px * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frame(performance.now());
    };

    const onMove = (e: PointerEvent): void => {
      pointer = { x: e.clientX, y: e.clientY };
      lastMove = performance.now();
    };
    const onOver = (e: PointerEvent): void => {
      const el = e.target instanceof Element ? e.target : null;
      const host = canvas.closest(HOST_SELECTOR);
      const next = Boolean(el?.closest(CTA_SELECTOR)) || Boolean(host && el && host.contains(el));
      if (next === isHappy) return;
      isHappy = next;
      if (isReduced) frame(performance.now());
    };
    const onLook = (e: Event): void => {
      if (!(e instanceof CustomEvent)) return;
      const d = e.detail as LookDetail;
      glance = { x: d.x, y: d.y, until: performance.now() + GLANCE_MS };
    };
    const onDown = (e: PointerEvent): void => {
      if (isReduced) return;
      const r = canvas.getBoundingClientRect();
      ripple = { u: ((e.clientX - r.left) / r.width) * 2 - 1, v: ((e.clientY - r.top) / r.height) * 2 - 1, age: 0 };
    };

    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? false;
      start();
    });
    const ro = new ResizeObserver(resize);
    const blinkTimer = isReduced ? window.setInterval(() => performance.now() >= blinkAt && start(), 500) : 0;
    io.observe(canvas);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener(MASCOT_LOOK_EVENT, onLook);
    document.addEventListener("visibilitychange", start);
    canvas.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(blinkTimer);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener(MASCOT_LOOK_EVENT, onLook);
      document.removeEventListener("visibilitychange", start);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [variant, density]);

  return (
    <canvas
      ref={ref}
      className={`${s.mascot} ${className}`}
      style={{ width: size }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
