import { beforeEach, describe, expect, it } from "vitest";
import { ANSWER_CACHE_SIZE, ANSWER_CACHE_TTL_MS, answerKey, cachedAnswer, clearAnswerCache, getCachedAnswer, setCachedAnswer } from "../src/lib/context/answerCache";

const pack = [{ id: "a#0", text: "Attention is all you need." }];

describe("answerCache", () => {
  beforeEach(() => clearAnswerCache());

  it("hits on the same normalized question + pack + provider, misses when the pack changes", async () => {
    let calls = 0;
    const compute = async () => `answer ${++calls}`;
    expect((await cachedAnswer("What is attention?", pack, "groq", compute)).cached).toBe(false);
    const again = await cachedAnswer("  what is ATTENTION ", pack, "groq", compute);
    expect(again).toEqual({ value: "answer 1", cached: true });
    expect((await cachedAnswer("What is attention?", [{ id: "a#0", text: "changed" }], "groq", compute)).cached).toBe(false);
    expect((await cachedAnswer("What is attention?", pack, "sandbox", compute)).cached).toBe(false);
  });

  it("expires after the TTL and evicts least-recently-used past the size cap", () => {
    setCachedAnswer("k", 1, 0);
    expect(getCachedAnswer("k", ANSWER_CACHE_TTL_MS + 1)).toBeUndefined();
    for (let i = 0; i <= ANSWER_CACHE_SIZE; i++) setCachedAnswer(answerKey(`q${i}`, pack, "p"), i);
    expect(getCachedAnswer(answerKey("q0", pack, "p"))).toBeUndefined();
    expect(getCachedAnswer(answerKey(`q${ANSWER_CACHE_SIZE}`, pack, "p"))).toBe(ANSWER_CACHE_SIZE);
  });
});
