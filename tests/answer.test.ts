import { describe, expect, it } from "vitest";
import { normalizeCitations, verifyCitations } from "@/lib/answer";
import type { PackedChunk } from "@/lib/context/pack";

const chunk = (id: string): PackedChunk => ({ id, slug: id.split("#")[0], title: id, text: "MemGPT pages memory. Self-RAG critiques itself. Accuracy rises up to 21.4 % on NQ with fewer tokens.", score: 1, tokens: 3, trimmed: false });
const pack = [chunk("memgpt#0"), chunk("self-rag#1")];

describe("citation verifier", () => {
  it("counts a sentence as supported only when it cites a chunk in the pack", () => {
    const v = verifyCitations("MemGPT pages memory [memgpt#0]. Self-RAG critiques itself [self-rag#1]. It is magic [invented#9]. No cite here.", pack);
    expect(v.unsupported).toEqual(["It is magic [invented#9].", "No cite here."]);
    expect(v.faithfulness).toBe(0.5);
    expect(v.citations.map((c) => c.id)).toEqual(["memgpt#0", "self-rag#1"]);
  });

  it("resolves a cited id with a small typo to the unique matching chunk, never across chunk indexes", () => {
    const v = verifyCitations("Self-RAG critiques itself [self-rug#1]. Wrong chunk [self-rag#0].", pack);
    expect(v.citations.map((c) => c.id)).toEqual(["self-rag#1"]);
    expect(v.unsupported).toEqual(["Wrong chunk [self-rag#0]."]);
  });

  it("does not split on abbreviations or decimals", () => {
    const v = verifyCitations("Accuracy rises (e.g., up to 21.4 % on NQ) with fewer tokens [memgpt#0].", pack);
    expect(v.faithfulness).toBe(1);
  });

  it("normalises full-width citation brackets", () => {
    expect(normalizeCitations("Claim 【memgpt#0】.")).toBe("Claim [memgpt#0].");
    expect(normalizeCitations("Claim [lost‑in‑the‑middle#0].")).toBe("Claim [lost-in-the-middle#0].");
    expect(normalizeCitations("Claim [memgpt#0 ].")).toBe("Claim [memgpt#0].");
  });
});
