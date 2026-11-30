import { describe, expect, it } from "vitest";
import { interleave, keyNumber, learnBullets } from "@/components/feed/feedOrder";

const items = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}` }));

describe("scroll feed interleave", () => {
  it("follows 2 for-you, underrated, new, popular, classic", () => {
    const queues = { "for-you": items("f", 4), underrated: items("u", 2), new: items("n", 2), popular: items("p", 2), classic: items("c", 2) };
    const { items: out, step } = interleave(queues, 8);
    expect(out.map((i) => i.slot)).toEqual(["for-you", "for-you", "underrated", "new", "popular", "classic", "for-you", "for-you"]);
    expect(step).toBe(8);
  });

  it("skips empty shelves and already-seen ids without mutating the input", () => {
    const queues = { "for-you": [{ id: "a" }, { id: "b" }], underrated: [{ id: "a" }, { id: "u" }], new: [] };
    const res = interleave(queues, 10);
    expect(res.items.map((i) => i.id)).toEqual(["a", "b", "u"]);
    expect(queues.underrated).toHaveLength(2);
  });

  it("resumes from the step it stopped at", () => {
    const queues = { "for-you": items("f", 4), underrated: items("u", 2) };
    const first = interleave(queues, 2);
    const second = interleave(first.queues, 1, new Set(first.items.map((i) => i.id)), first.step);
    expect(second.items[0].slot).toBe("underrated");
  });
});

describe("learn bullets + key number", () => {
  const abstract = "Large models are slow to serve. We propose PagedKV, a cache layout for serving. It improves throughput by 2.4x over vLLM. Memory waste drops to under 4%. Related work is discussed.";

  it("picks claim/number sentences in reading order", () => {
    const b = learnBullets(abstract);
    expect(b).toHaveLength(3);
    expect(b[0]).toMatch(/We propose/);
    expect(b.join(" ")).toMatch(/2\.4x/);
  });

  it("prefers an existing summary", () => {
    expect(learnBullets(abstract, ["one", "two"])).toEqual(["one", "two"]);
  });

  it("takes the first figure from the abstract, else citations", () => {
    expect(keyNumber(abstract)).toEqual({ value: "2.4×", label: "from the abstract" });
    expect(keyNumber("No numbers here.", 120)).toEqual({ value: "120", label: "citations" });
    expect(keyNumber("No numbers here.")).toBeUndefined();
  });
});
