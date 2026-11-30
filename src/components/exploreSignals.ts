import { useCallback, useEffect, useRef } from "react";
import { postJson } from "./api";
import type { RankedPaperX } from "./exploreTypes";

const DWELL_MS = 1500;
const FLUSH_MS = 2000;
const BATCH = 10;

interface Tracked {
  paper: RankedPaperX;
  position: number;
}

/** Fire-and-forget implicit feedback; the grid is never replaced from these responses. */
export function sendSignal(paper: RankedPaperX, action: "open" | "skip", position: number): void {
  postJson<unknown>("/api/explore/feedback", { paper, action, position }).catch(() => undefined);
}

/**
 * Skip signal: a card fully visible for > DWELL_MS, then scrolled away without
 * being opened. Each paper is reported at most once per session (module scope).
 */
const reportedThisSession = new Set<string>();

export function useSkipSignals(lookup: (id: string) => Tracked | undefined): {
  observe: (id: string, el: HTMLElement | null) => void;
  markOpened: (id: string) => void;
} {
  const lookupRef = useRef(lookup);
  lookupRef.current = lookup;
  const observer = useRef<IntersectionObserver | null>(null);
  const elements = useRef(new Map<string, HTMLElement>());
  const visibleSince = useRef(new Map<string, number>());
  const opened = useRef(new Set<string>());
  const queue = useRef<Tracked[]>([]);
  const timer = useRef<number | undefined>(undefined);

  const flush = useCallback(() => {
    timer.current = undefined;
    queue.current.splice(0, BATCH).forEach((t) => sendSignal(t.paper, "skip", t.position));
    if (queue.current.length > 0) timer.current = window.setTimeout(flush, FLUSH_MS);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.paperId;
          if (!id) continue;
          if (entry.intersectionRatio >= 0.99) {
            if (!visibleSince.current.has(id)) visibleSince.current.set(id, now);
            continue;
          }
          const since = visibleSince.current.get(id);
          visibleSince.current.delete(id);
          if (since === undefined || now - since < DWELL_MS) continue;
          if (opened.current.has(id) || reportedThisSession.has(id)) continue;
          const tracked = lookupRef.current(id);
          if (!tracked) continue;
          reportedThisSession.add(id);
          queue.current.push(tracked);
          if (timer.current === undefined) timer.current = window.setTimeout(flush, FLUSH_MS);
        }
      },
      { threshold: [0, 1] },
    );
    observer.current = io;
    elements.current.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      observer.current = null;
      window.clearTimeout(timer.current);
      flush();
    };
  }, [flush]);

  const observe = useCallback((id: string, el: HTMLElement | null) => {
    const prev = elements.current.get(id);
    if (prev && prev !== el) {
      observer.current?.unobserve(prev);
      elements.current.delete(id);
    }
    if (el && prev !== el) {
      el.dataset.paperId = id;
      elements.current.set(id, el);
      observer.current?.observe(el);
    }
  }, []);

  const markOpened = useCallback((id: string) => {
    opened.current.add(id);
  }, []);

  return { observe, markOpened };
}
