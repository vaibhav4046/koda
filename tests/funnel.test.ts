import { describe, expect, it } from "vitest";
import { runFunnel, type FunnelDoc } from "@/lib/context/funnel";

const filler = (topic: string, n: number) =>
  Array.from({ length: n }, (_, i) => `Sentence ${i} about ${topic} reports ${i * 3}% gains on Benchmark${i}. `).join("");

const docs: FunnelDoc[] = [
  { slug: "rag", title: "Retrieval augmented generation", tags: ["rag"], text: filler("retrieval augmented generation", 60), validUntil: null, links: ["memory"] },
  { slug: "memory", title: "Agent memory", tags: ["memory"], text: filler("agent memory paging", 40), validUntil: null, links: ["rag"] },
  { slug: "old", title: "Superseded retrieval survey", tags: ["rag"], text: filler("retrieval", 30), validUntil: "2020-01-01", links: [] },
  { slug: "dup", title: "Retrieval augmented generation copy", tags: ["rag"], text: filler("retrieval augmented generation", 60), validUntil: null, links: [] },
];

describe("context funnel", () => {
  it("never exceeds the token budget and reports honest telemetry", () => {
    const { pack, telemetry } = runFunnel("retrieval augmented generation gains", docs, { budget: 400 });
    expect(telemetry.packedTokens).toBeLessThanOrEqual(400);
    expect(pack.reduce((s, c) => s + c.tokens, 0)).toBe(telemetry.packedTokens);
    expect(telemetry.expiredPruned).toBe(1);
    expect(telemetry.duplicatesDropped).toBeGreaterThan(0);
    expect(telemetry.rawTokens).toBeGreaterThan(telemetry.packedTokens);
    expect(pack.every((c) => /^[a-z-]+#\d+$/.test(c.id))).toBe(true);
  });

  it("keeps historical notes only when asked", () => {
    expect(runFunnel("retrieval", docs, { historical: true }).telemetry.expiredPruned).toBe(0);
  });

  it("measures recoverability and retries once when it is low", () => {
    const { telemetry } = runFunnel("retrieval augmented generation", docs, { budget: 120 });
    expect(telemetry.recoverability).toBeGreaterThan(0);
    expect(telemetry.recoverability).toBeLessThanOrEqual(1);
    if (telemetry.recoverability < 0.85) expect(telemetry.compactionRetried).toBe(true);
  });

  it("expands one hop along wikilinks", () => {
    const { telemetry, pack } = runFunnel("retrieval augmented generation", docs.slice(0, 2), { stage2K: 2 });
    expect(telemetry.graphExpanded).toBeGreaterThanOrEqual(1);
    expect(pack.some((c) => c.slug === "memory")).toBe(true);
  });

  it("recalls a non-English note for a query in the same language", () => {
    const ru: FunnelDoc = { slug: "ru", title: "Нейронные сети", tags: [], text: "Трансформер использует механизм внимания для машинного перевода.", validUntil: null, links: [] };
    const { pack } = runFunnel("механизм внимания трансформер", [...docs, ru]);
    expect(pack[0]?.slug).toBe("ru");
  });
});
