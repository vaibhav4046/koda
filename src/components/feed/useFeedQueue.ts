import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage, getJson } from "../api";
import type { Shelf, ShelfPaperX, ShelfResponseX } from "../exploreTypes";
import { CYCLE, interleave } from "./feedOrder";

const SHELVES: Shelf[] = ["for-you", "underrated", "new", "popular", "classic"];
const PAGE = 6;
const LOW_WATER = 2;

type Slotted = ShelfPaperX & { slot: Shelf };
interface ShelfState { queue: ShelfPaperX[]; offset: number; hasMore: boolean }
const empty = (): ShelfState => ({ queue: [], offset: 0, hasMore: true });

/**
 * Scroll-feed data: one queue per shelf, interleaved by CYCLE. `more()` appends the next 6 cards and
 * prefetches any shelf running low, so the next page is usually ready before the user reaches it.
 */
export function useFeedQueue(): { items: Slotted[]; error: string | null; isLoading: boolean; more: () => void; remove: (id: string) => void } {
  const shelves = useRef<Record<Shelf, ShelfState>>(Object.fromEntries(SHELVES.map((s) => [s, empty()])) as Record<Shelf, ShelfState>);
  const step = useRef(0);
  const seen = useRef(new Set<string>());
  const [items, setItems] = useState<Slotted[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);

  const inflight = useRef(new Map<Shelf, Promise<void>>());

  /** One request per shelf at a time; concurrent callers share the in-flight promise. */
  const fetchShelf = useCallback((shelf: Shelf): Promise<void> => {
    const pending = inflight.current.get(shelf);
    if (pending) return pending;
    if (!shelves.current[shelf].hasMore) return Promise.resolve();
    const p = loadShelf(shelf).finally(() => inflight.current.delete(shelf));
    inflight.current.set(shelf, p);
    return p;
  }, []);

  async function loadShelf(shelf: Shelf): Promise<void> {
    const st = shelves.current[shelf];
    try {
      const res = await getJson<ShelfResponseX>(`/api/explore?shelf=${shelf}&offset=${st.offset}`);
      const cur = shelves.current[shelf];
      shelves.current[shelf] = { queue: [...cur.queue, ...res.papers], offset: cur.offset + res.papers.length, hasMore: res.hasMore && res.papers.length > 0 };
    } catch (e: unknown) {
      shelves.current[shelf] = { ...shelves.current[shelf], hasMore: false };
      setError((prev) => prev ?? `${shelf}: ${errorMessage(e)}`);
    }
  }

  const take = useCallback((count: number) => {
    const queues = Object.fromEntries(SHELVES.map((s) => [s, shelves.current[s].queue])) as Record<Shelf, ShelfPaperX[]>;
    const res = interleave(queues, count, seen.current, step.current);
    step.current = res.step;
    for (const s of SHELVES) shelves.current[s] = { ...shelves.current[s], queue: res.queues[s] ?? [] };
    res.items.forEach((i) => seen.current.add(i.id));
    if (res.items.length) setItems((prev) => [...prev, ...res.items]);
    // Prefetch: refill shelves the next cycle will need.
    SHELVES.filter((s) => shelves.current[s].queue.length < LOW_WATER * CYCLE.filter((c) => c === s).length).forEach((s) => void fetchShelf(s));
  }, [fetchShelf]);

  useEffect(() => {
    let isLive = true;
    Promise.all(SHELVES.map(fetchShelf)).then(() => {
      if (!isLive) return;
      take(PAGE * 2);
      setLoading(false);
    });
    return () => {
      isLive = false;
    };
  }, [fetchShelf, take]);

  const more = useCallback(() => take(PAGE), [take]);
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((p) => p.id !== id)), []);
  return { items, error, isLoading, more, remove };
}
