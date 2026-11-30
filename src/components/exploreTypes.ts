import type { ExploreResponse, RankedPaper } from "@/lib/types";
import type { Shelf } from "@/lib/watch/shelves";

/** Optional fields from the ranker upgrade; absent on older backends. */
export type RankedPaperX = RankedPaper & {
  retriever?: string[];
  predicted?: { like: number; open: number; skip: number };
};

export type ExploreResponseX = Omit<ExploreResponse, "papers"> & {
  papers: RankedPaperX[];
  funnel?: { sourced: number; firstPass: number; ranked: number; shown: number };
};

/** "taste-neighbors" -> "Taste neighbors" */
export function humanizeRetriever(id: string): string {
  const words = id.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Spectrum shelves served by GET /api/explore?shelf=… (see src/lib/watch/shelves.ts). */
export type { Shelf };
export type ShelfPaperX = RankedPaperX & {
  shelf: Shelf;
  reason: string;
  citedBy?: number;
  /** Present when an LLM summary exists; the scroll feed shows it instead of abstract sentences. */
  summary?: string[];
};
export interface ShelfResponseX extends Omit<ExploreResponseX, "papers"> { shelf: Shelf; papers: ShelfPaperX[]; hasMore: boolean }
