import { describe, expect, it } from "vitest";
import { evidenceThreshold } from "@/lib/answer";
import { emptyProfile, tasteTopics } from "@/lib/context/cognition";
import type { VaultNote } from "@/lib/types";
import type { PackedChunk } from "@/lib/context/pack";

const note = (slug: string, tags: string[], title: string): VaultNote => ({
  slug, title, tags, body: "", path: "", filedAt: "2026-11-30T00:00:00.000Z", status: "unread",
} as unknown as VaultNote);

const chunk = (id: string, score: number): PackedChunk => ({ id, score } as PackedChunk);

describe("limit fixes", () => {
  it("drops generic words from taste topics", () => {
    const notes = [note("a", ["long-context", "retrieval-augmented generation"], "Models across based tokens"), note("b", ["memory"], "Across based models")];
    const topics = tasteTopics(emptyProfile(), notes, 8).map((t) => t.topic);
    expect(topics).toContain("long-context");
    expect(topics).not.toContain("across");
    expect(topics).not.toContain("based");
    expect(topics).not.toContain("models");
  });

  it("adapts the evidence floor to the runner-up score", () => {
    expect(evidenceThreshold([chunk("a#0", 5), chunk("b#0", 1)])).toBeCloseTo(2.5);
    expect(evidenceThreshold([chunk("a#0", 3), chunk("b#0", 2.8)])).toBeCloseTo(3.5);
    expect(evidenceThreshold([chunk("a#0", 2.6), chunk("b#0", 2.2)])).toBeCloseTo(3.08);
    expect(evidenceThreshold([chunk("a#0", 2), chunk("b#0", 1.5)])).toBeCloseTo(2.5);
  });
});
