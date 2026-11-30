import { describe, expect, it } from "vitest";
import { buildCover, classifyFamily, coverColors, extractKeyNumber, keyNumberText } from "@/lib/covers";
import { keyTerm, shortTitle } from "@/lib/covers";

const kn = (...t: string[]) => keyNumberText(extractKeyNumber(...t));

describe("cover key number", () => {
  it("lifts the documented formats verbatim", () => {
    expect(kn("Our model reaches 28.4 BLEU on WMT14 English-German.")).toBe("28.4 BLEU");
    expect(kn("The kernel is 4.2x faster than FlashAttention.")).toBe("4.2× faster");
    expect(kn("We scale attention to 1M tokens of context.")).toBe("1M tokens");
    expect(kn("It reduces KV cache memory usage by 37% at no quality loss.")).toBe("−37% memory");
  });

  it("handles the common variants", () => {
    expect(kn("a speedup of 3.1x on A100s")).toBe("3.1× speedup");
    expect(kn("uses 40% less memory than LoRA")).toBe("−40% memory");
    expect(kn("improves accuracy by 12.5% over CoT")).toBe("+12.5% accuracy");
    expect(kn("a 128k-token context window")).toBe("128K tokens");
    expect(kn("trained with 1 million tokens per batch")).toBe("1M tokens");
    expect(kn("a 7B parameter model")).toBe("7B params");
    expect(kn("it achieves 92.1% accuracy on GSM8K")).toBe("92.1% accuracy");
    expect(kn("a BLEU score of 41.0 on the test set")).toBe("41.0 BLEU");
  });

  it("prefers the title over the abstract", () => {
    expect(kn("Ring Attention to 1M tokens", "and it runs 2x faster")).toBe("1M tokens");
  });

  it("never invents a number", () => {
    expect(extractKeyNumber("A survey of retrieval-augmented generation.")).toBeUndefined();
    expect(extractKeyNumber("We use 3x3 convolutions and evaluate in 2024 on Table 2.")).toBeUndefined();
    expect(extractKeyNumber("The margin is 10 em wide; 5 x more is not a claim.")).toBeUndefined();
    expect(extractKeyNumber(undefined, "")).toBeUndefined();
  });
});

describe("cover family", () => {
  it.each([
    ["ReAct: Synergizing Reasoning and Acting in Language Model Agents", "agents"],
    ["Dense Passage Retrieval for Open-Domain Question Answering", "retrieval"],
    ["Ring Attention for Near-Infinite Long-Context Transformers", "memory"],
    ["QLoRA: Efficient Finetuning of Quantized LLMs", "inference"],
    ["MMLU: Measuring Massive Multitask Language Understanding Benchmark", "evaluation"],
    ["Tree of Thoughts: Deliberate Problem Solving with Chain-of-Thought Reasoning", "reasoning"],
    ["An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale", "vision"],
    ["On the Sociology of Peer Review", "other"],
  ])("%s -> %s", (title, family) => {
    expect(classifyFamily({ title })).toBe(family);
  });

  it("uses tags and abstract when the title is silent", () => {
    expect(classifyFamily({ title: "Untitled Draft", tags: ["rag"] })).toBe("retrieval");
    expect(classifyFamily({ title: "Untitled Draft", abstract: "We study speculative decoding latency." })).toBe("inference");
  });
});

describe("cover determinism", () => {
  const paper = { id: "2401.12345", title: "Ring Attention for Long-Context Transformers", abstract: "Scales to 1M tokens." };

  it("same id gives the same SVG string; a different id gives a different one", () => {
    expect(buildCover(paper).svg).toBe(buildCover({ ...paper }).svg);
    expect(buildCover({ ...paper, id: "2401.99999" }).svg).not.toBe(buildCover(paper).svg);
    expect(buildCover(paper).svg.length).toBeGreaterThan(200);
  });

  it("every family motif emits only numeric/hex markup (no paper text)", () => {
    const titles = ["agents", "retrieval", "long-context", "quantization", "benchmark", "reasoning", "image", "pottery <script>"];
    for (const t of titles) {
      const svg = buildCover({ id: t, title: `${t} <b>x</b>` }).svg;
      expect(svg).not.toMatch(/<script|<b>|undefined|NaN/);
    }
  });

  it("hero falls back to a monogram, and variants recolor", () => {
    const c = buildCover({ id: "a", title: "Mamba: Linear-Time Sequence Modeling with Selective State Spaces" });
    expect(c.hero).toEqual({ value: "Mamba", label: "", isNumber: false });
    expect(c.title).toBe("Linear-Time Sequence Modeling with Selective State…");
    expect(coverColors({ id: "a", title: "x", variant: "gem" }).bg).toBe("#f2f5eb");
    expect(coverColors({ id: "a", title: "x", variant: "inverted" }).bg).toBe("#68ef3f");
  });

  it("short titles and key terms", () => {
    expect(shortTitle("Attention Is All You Need")).toBe("Attention Is All You Need");
    expect(shortTitle("A Very Long Title That Keeps Going On And On")).toBe("A Very Long Title That Keeps…");
    expect(keyTerm("Low-Rank Adaptation with LoRA adapters")).toBe("LoRA");
    expect(keyTerm("AliceAI-Foundation-80B-A3B-Base")).toBe("AliceAI");
    expect(keyTerm("Retrieval-Augmented Generation for Knowledge-Intensive Tasks")).toBe("Generation");
    expect(keyTerm("Retrieval-Augmented Knowledge-Intensive")).toBe("RAK");
    expect(keyTerm("Beyond Top-k Retrieval: Position Matters")).toBe("Retrieval");
  });
});
