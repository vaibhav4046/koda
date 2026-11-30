import { describe, expect, it } from "vitest";
import { extractiveAnswer } from "@/lib/answer";
import { GOLDEN, hasFact, scoreRow } from "@/lib/evals/golden";
import type { PackedChunk } from "@/lib/context/pack";

describe("golden eval scoring", () => {
  it("matches facts case-insensitively and numbers as whole numbers", () => {
    expect(hasFact("Reaches 28.4 BLEU", "28.4")).toBe(true);
    expect(hasFact("Reaches 28.4 BLEU", "8.4")).toBe(false);
    expect(hasFact("up to 21.4% with about 4x fewer", "21.4%")).toBe(true);
    expect(hasFact("Document reordering mitigates bias", "Reorder")).toBe(true);
  });

  it("scores recall, citation precision and fact coverage", () => {
    const item = { id: "t", question: "q", expectedSlugs: ["a", "b"], keyFacts: ["x", "y"] };
    expect(scoreRow(item, ["a", "c"], ["a", "c", "c", "b"], "has x alone")).toEqual({
      recallAtK: 0.5, citationPrecision: 0.5, keyFactCoverage: 0.5, missingFacts: ["y"],
    });
    expect(scoreRow(item, [], [], "").citationPrecision).toBe(0);
  });

  it("ships 10 answerable golden items over the seeded papers and 6 off-vault ones", () => {
    const answerable = GOLDEN.filter((g) => !g.abstain);
    expect(answerable).toHaveLength(10);
    expect(answerable.every((g) => g.keyFacts.length >= 1 && g.keyFacts.length <= 3 && g.expectedSlugs.length > 0)).toBe(true);
    expect(GOLDEN.filter((g) => g.abstain && g.expectedSlugs.length === 0)).toHaveLength(6);
  });

  it("extractive answers keep decimal numbers intact", () => {
    const chunk = { id: "aiayn#0", slug: "aiayn", title: "T", text: "Reaches 28.4 BLEU on WMT 2014. Other text.", tokens: 10, score: 1, trimmed: false } as PackedChunk;
    expect(extractiveAnswer("What BLEU on WMT 2014?", [chunk], 1)).toContain("28.4 BLEU");
  });
});
