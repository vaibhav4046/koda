import { describe, expect, it } from "vitest";
import { termVector } from "@/lib/context/bm25";
import { parseWorks, shelfUrl, underratedReason, underratedScore, type CitedPaper } from "@/lib/watch/underrated";
import { paper } from "./helpers";

const cited = (id: string, title: string, citedBy: number, recentCites: number, extra: Partial<CitedPaper> = {}): CitedPaper => ({
  ...paper(id, title, ["inference"], `${title}. We reduce latency of llm inference with a kv cache.`),
  source: "openalex", upvotes: 0, citedBy, recentCites, sinceYear: 2025, isOpenAccess: true, hasCode: false, venue: "MLSys", ...extra,
});

const taste = termVector("inference kv cache latency serving");

describe("underrated score", () => {
  it("ranks a low-cited relevant paper above a high-cited one on the same topic", () => {
    const gem = cited("gem", "Paged KV cache eviction for inference", 14, 9);
    const famous = cited("famous", "Paged KV cache eviction for inference at scale", 280, 120);
    expect(underratedScore(gem, taste, ["inference"])).toBeGreaterThan(underratedScore(famous, taste, ["inference"]));
  });

  it("ranks a relevant paper above an irrelevant one with the same citations", () => {
    const relevant = cited("a", "KV cache compression for inference", 20, 10);
    const offTopic = { ...cited("b", "Protein folding with graph networks", 20, 10), abstract: "Protein folding graph networks." };
    expect(underratedScore(relevant, taste, ["inference"])).toBeGreaterThan(underratedScore(offTopic, taste, ["inference"]));
  });

  it("prefers recent momentum: same total, more citations in the last two years", () => {
    const rising = cited("r", "KV cache eviction", 30, 25);
    const fading = cited("f", "KV cache eviction", 30, 2);
    expect(underratedScore(rising, taste, [])).toBeGreaterThan(underratedScore(fading, taste, []));
  });

  it("explains itself only with numbers from the record", () => {
    expect(underratedReason(cited("g", "KV cache", 14, 9), ["inference"])).toBe("cited 14× — 9 since 2025; matches your 'inference' interest");
  });

  it("parses OpenAlex works, counting only current + previous year citations", () => {
    const body = JSON.stringify({ results: [{
      id: "https://openalex.org/W1", doi: "https://doi.org/10.48550/arxiv.2502.10424", title: "QuantSpec", publication_date: "2025-01-01",
      cited_by_count: 43, counts_by_year: [{ year: 2026, cited_by_count: 35 }, { year: 2025, cited_by_count: 6 }, { year: 2024, cited_by_count: 2 }],
      abstract_inverted_index: { Code: [0], at: [1], "github.com/x": [2] }, open_access: { is_oa: true }, primary_location: { source: { display_name: "ICML" } },
    }] });
    const [w] = parseWorks(body, new Date("2026-11-30"));
    expect(w).toMatchObject({ id: "arxiv:2502.10424", citedBy: 43, recentCites: 41, sinceYear: 2025, isOpenAccess: true, hasCode: true, venue: "ICML" });
  });

  it("asks OpenAlex for 3-300 citations, published 6 months to 5 years ago", () => {
    const url = decodeURIComponent(shelfUrl("underrated", ["kv cache"], Date.parse("2026-11-30")));
    expect(url).toContain("cited_by_count:3-300");
    expect(url).toContain("to_publication_date:2026-06-01");
    expect(url).toContain("from_publication_date:2021-12-01");
  });
});
