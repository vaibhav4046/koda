import type { ExploreResponse, RankedPaper } from "@/lib/types";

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
