import { useCallback, useEffect, useRef, useState } from "react";

/** ≥3 s on a card reads as a light positive ("open"); leaving within 1.2 s is a "skip" at that position. */
export const DWELL_OPEN_MS = 3000;
export const QUICK_SKIP_MS = 1200;

export type DwellVerdict = "open" | "skip" | null;

export function verdictFor(dwellMs: number): DwellVerdict {
  if (dwellMs >= DWELL_OPEN_MS) return "open";
  if (dwellMs < QUICK_SKIP_MS) return "skip";
  return null;
}

/**
 * Tracks which full-screen card is active (≥60% visible inside `root`) and reports how long the previous one
 * was on screen. Each card id is reported at most once.
 */
export function useDwell(onLeave: (id: string, dwellMs: number) => void): {
  rootRef: (el: HTMLElement | null) => void;
  observe: (id: string, el: HTMLElement | null) => void;
  activeId: string | null;
} {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const io = useRef<IntersectionObserver | null>(null);
  const els = useRef(new Map<string, HTMLElement>());
  const active = useRef<{ id: string; since: number } | null>(null);
  const reported = useRef(new Set<string>());
  const leaveRef = useRef(onLeave);
  leaveRef.current = onLeave;

  const leave = useCallback((now: number) => {
    const prev = active.current;
    if (!prev || reported.current.has(prev.id)) return;
    reported.current.add(prev.id);
    leaveRef.current(prev.id, now - prev.since);
  }, []);

  useEffect(() => {
    if (!root || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.feedId;
          if (!id || !e.isIntersecting || e.intersectionRatio < 0.6 || active.current?.id === id) continue;
          leave(now);
          active.current = { id, since: now };
          setActiveId(id);
        }
      },
      { root, threshold: [0.6] },
    );
    io.current = observer;
    els.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [root, leave]);

  const observe = useCallback((id: string, el: HTMLElement | null) => {
    const prev = els.current.get(id);
    if (prev === el) return;
    if (prev) io.current?.unobserve(prev);
    if (!el) {
      els.current.delete(id);
      return;
    }
    el.dataset.feedId = id;
    els.current.set(id, el);
    io.current?.observe(el);
  }, []);

  return { rootRef: setRoot, observe, activeId };
}
