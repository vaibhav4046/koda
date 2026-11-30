import { describe, expect, it } from "vitest";
import type { RatedItem } from "../src/lib/context/cognition";
import { evaluateLearnedRanker, lossAndGrad, ndcgAt5, train, type Example, type FeedbackEvent } from "../src/lib/watch/learnedRanker";

const tiny: Example[] = [
  { x: [0.9, 0.1, 0.5], y: 1, w: 1, hand: 0 },
  { x: [0.1, 0.8, 0.2], y: 0, w: 1, hand: 0 },
  { x: [0.5, 0.4, 0.9], y: 0.6, w: 0.5, hand: 0 },
];

describe("learnedRanker", () => {
  it("analytic gradient matches a numerical gradient", () => {
    const m = { w: [0.3, -0.2, 0.1], b: 0.05 };
    const { gw, gb } = lossAndGrad(m, tiny, 0.1);
    const h = 1e-6;
    m.w.forEach((_, i) => {
      const up = { ...m, w: m.w.map((x, j) => (j === i ? x + h : x)) };
      const dn = { ...m, w: m.w.map((x, j) => (j === i ? x - h : x)) };
      const num = (lossAndGrad(up, tiny, 0.1).loss - lossAndGrad(dn, tiny, 0.1).loss) / (2 * h);
      expect(gw[i]).toBeCloseTo(num, 6);
    });
    const numB = (lossAndGrad({ ...m, b: m.b + h }, tiny, 0.1).loss - lossAndGrad({ ...m, b: m.b - h }, tiny, 0.1).loss) / (2 * h);
    expect(gb).toBeCloseTo(numB, 6);
  });

  it("training reduces loss", () => {
    const { losses } = train(tiny, { epochs: 100 });
    expect(losses.at(-1)).toBeLessThan(losses[0] * 0.8);
  });

  it("ndcg@5 is 1 for a perfect order", () => {
    expect(ndcgAt5([{ s: 3, y: 1 }, { s: 2, y: 0.6 }, { s: 1, y: 0 }])).toBe(1);
  });

  it("keeps hand weights with fewer than 20 events", () => {
    const item = (i: number): RatedItem => ({ id: `p${i}`, label: 1, at: new Date(2026, 0, i + 1).toISOString(), title: `paper ${i}`, tags: ["rag"], abstract: "retrieval", publishedAt: "2026-01-01", upvotes: 1 });
    const events: FeedbackEvent[] = Array.from({ length: 12 }, (_, i) => ({ item: item(i), signal: i % 2 ? "like" : "skip", position: i }));
    const d = evaluateLearnedRanker(events, [], false);
    expect(d.gate).toBe("insufficient-data");
    expect(d.model).toBeNull();
  });
});
