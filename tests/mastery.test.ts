import { describe, expect, it } from "vitest";
import { applyAnswer, bktUpdate, BASE_PRIOR, conceptsOf, freshState, levelFor, nextBox, P_MAX, P_MIN, priorFor, selectNext } from "@/lib/mastery";
import type { ConceptState } from "@/lib/mastery";

const NOW = new Date("2026-11-30T12:00:00Z");
const state = (over: Partial<ConceptState>): ConceptState => ({ ...freshState(0.5, NOW), ...over });

describe("BKT update", () => {
  it("correct raises, wrong lowers, across the whole range", () => {
    for (const p of [0.02, 0.1, 0.3, 0.5, 0.8, 0.98]) {
      expect(bktUpdate(p, true)).toBeGreaterThanOrEqual(p);
      expect(bktUpdate(p, false)).toBeLessThanOrEqual(p);
    }
    expect(bktUpdate(0.5, true)).toBeGreaterThan(0.5);
    expect(bktUpdate(0.5, false)).toBeLessThan(0.5);
  });
  it("stays within bounds after many answers", () => {
    let hi = 0.5;
    let lo = 0.5;
    for (let i = 0; i < 50; i++) {
      hi = bktUpdate(hi, true);
      lo = bktUpdate(lo, false);
    }
    expect(hi).toBe(P_MAX);
    expect(lo).toBe(P_MIN);
  });
});

describe("Leitner boxes", () => {
  it("right moves up one box capped at 5, wrong resets to 1", () => {
    expect(nextBox(1, true)).toBe(2);
    expect(nextBox(5, true)).toBe(5);
    expect(nextBox(4, false)).toBe(1);
  });
  it("schedules the next review by box interval", () => {
    const s = applyAnswer(state({ box: 2 }), true, NOW);
    expect(s.box).toBe(3);
    expect(new Date(s.due).getTime() - NOW.getTime()).toBe(4 * 86_400_000);
    const w = applyAnswer(s, false, NOW);
    expect(w.box).toBe(1);
    expect(w.streakWrong).toBe(1);
    expect(new Date(w.due).getTime() - NOW.getTime()).toBe(86_400_000);
  });
});

describe("level thresholds", () => {
  it("easy < 0.4 <= medium < 0.75 <= hard", () => {
    expect(levelFor(0.39)).toBe("easy");
    expect(levelFor(0.4)).toBe("medium");
    expect(levelFor(0.74)).toBe("medium");
    expect(levelFor(0.75)).toBe("hard");
  });
});

describe("next-question selection", () => {
  const future = new Date(NOW.getTime() + 3 * 86_400_000).toISOString();
  it("prefers a due concept over a weaker one that is not due", () => {
    const pick = selectNext({ weakNotDue: state({ p: 0.1, due: future, seen: 3 }), due: state({ p: 0.6, seen: 2 }) }, NOW);
    expect(pick?.concept).toBe("due");
    expect(pick?.reason).toMatch(/Due for review/);
  });
  it("among due concepts picks the weakest; when none due, the weakest overall", () => {
    expect(selectNext({ a: state({ p: 0.7, seen: 1 }), b: state({ p: 0.2, seen: 1 }) }, NOW)?.concept).toBe("b");
    expect(selectNext({ a: state({ p: 0.7, due: future, seen: 1 }), b: state({ p: 0.3, due: future, seen: 1 }) }, NOW)?.concept).toBe("b");
  });
  it("steps the level down after two misses in a row", () => {
    const pick = selectNext({ x: state({ p: 0.8, seen: 4, streakWrong: 2 }) }, NOW);
    expect(pick?.level).toBe("medium");
    expect(pick?.reason).toMatch(/missed this 2 times/);
  });
});

describe("priors from signals", () => {
  const notes = [{ slug: "rag-paper", arxivId: "2401.1" }];
  it("liked/authored raise the prior, confusion lowers it", () => {
    const none = { liked: new Set<string>(), authored: {}, confusion: {} };
    expect(priorFor("retrieval", notes, none)).toBeCloseTo(BASE_PRIOR);
    expect(priorFor("retrieval", notes, { ...none, liked: new Set(["arxiv:2401.1"]) })).toBeGreaterThan(BASE_PRIOR);
    expect(priorFor("retrieval", notes, { ...none, authored: { retrieval: 0.4 } })).toBeGreaterThan(BASE_PRIOR);
    expect(priorFor("retrieval", notes, { ...none, confusion: { retrieval: 3 } })).toBeLessThan(BASE_PRIOR);
  });
  it("groups notes by top tag", () => {
    const m = conceptsOf([{ slug: "a", tags: ["RAG", "x"] }, { slug: "b", tags: ["rag"] }, { slug: "c", tags: [] }]);
    expect(m.get("rag")).toEqual(["a", "b"]);
    expect(m.size).toBe(1);
  });
});
