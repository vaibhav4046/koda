import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from "react";

const QUERIES = ["(min-width: 1024px)", "(min-width: 640px)"];

function subscribe(cb: () => void): () => void {
  const mqs = QUERIES.map((q) => window.matchMedia(q));
  mqs.forEach((m) => m.addEventListener("change", cb));
  return () => mqs.forEach((m) => m.removeEventListener("change", cb));
}

function snapshot(): number {
  if (window.matchMedia(QUERIES[0]).matches) return 3;
  return window.matchMedia(QUERIES[1]).matches ? 2 : 1;
}

/** 3 columns on desktop, 2 on tablet, 1 on phone. */
export function useColumnCount(): number {
  return useSyncExternalStore(subscribe, snapshot, () => 3);
}

/** Round-robin into columns so rank order reads left-to-right, top-to-bottom. */
export function distribute<T>(items: T[], cols: number): T[][] {
  const out: T[][] = Array.from({ length: cols }, () => []);
  items.forEach((item, i) => out[i % cols].push(item));
  return out;
}

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/**
 * FLIP re-rank: call `capture()` right before the data changes; after the next
 * layout every registered node animates (transform only) from its old position.
 */
export function useFlip(trigger: unknown): {
  register: (id: string, el: HTMLElement | null) => void;
  capture: () => void;
} {
  const nodes = useRef(new Map<string, HTMLElement>());
  const first = useRef<Map<string, DOMRect> | null>(null);

  const register = useCallback((id: string, el: HTMLElement | null) => {
    if (el) nodes.current.set(id, el);
    else nodes.current.delete(id);
  }, []);

  const capture = useCallback(() => {
    const rects = new Map<string, DOMRect>();
    nodes.current.forEach((el, id) => rects.set(id, el.getBoundingClientRect()));
    first.current = rects;
  }, []);

  useLayoutEffect(() => {
    const prev = first.current;
    first.current = null;
    if (!prev || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    nodes.current.forEach((el, id) => {
      const from = prev.get(id);
      if (!from) {
        el.animate([{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "none" }], {
          duration: 320,
          easing: EASE,
        });
        return;
      }
      const to = el.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
        duration: 560,
        easing: EASE,
      });
    });
  }, [trigger]);

  return { register, capture };
}
