import { describe, expect, it } from "vitest";
import { classifyLink, extractReferencesByKeyword } from "../src/lib/studypack/classify";
import { citedSlugs, composePack } from "../src/lib/studypack/compose";

describe("classifyLink", () => {
  it("recognises youtube watch, short and youtu.be links", () => {
    expect(classifyLink("https://www.youtube.com/watch?v=kCc8FmEb1nY")).toMatchObject({ kind: "youtube", id: "kCc8FmEb1nY" });
    expect(classifyLink("https://youtu.be/kCc8FmEb1nY?t=30")).toMatchObject({ kind: "youtube", id: "kCc8FmEb1nY" });
    expect(classifyLink("https://www.youtube.com/shorts/abcDEF12345")).toMatchObject({ kind: "youtube", id: "abcDEF12345" });
  });
  it("recognises arxiv abs/pdf links and bare ids", () => {
    expect(classifyLink("https://arxiv.org/abs/1706.03762v7")).toMatchObject({ kind: "arxiv", id: "1706.03762" });
    expect(classifyLink("https://arxiv.org/pdf/1512.03385")).toMatchObject({ kind: "arxiv", id: "1512.03385" });
    expect(classifyLink("arXiv:1706.03762")).toMatchObject({ kind: "arxiv", id: "1706.03762" });
  });
  it("recognises DOIs and treats other pages as blogs", () => {
    expect(classifyLink("https://doi.org/10.1038/nature14539")).toMatchObject({ kind: "doi", id: "10.1038/nature14539" });
    expect(classifyLink("10.1145/3292500.3330701")).toMatchObject({ kind: "doi" });
    expect(classifyLink("https://lilianweng.github.io/posts/2023-06-23-agent/")).toMatchObject({ kind: "blog" });
  });
  it("rejects non-links and unsafe schemes", () => {
    expect(classifyLink("hello world")).toBeNull();
    expect(classifyLink("javascript:alert(1)")).toBeNull();
    expect(classifyLink("https://www.youtube.com/watch")).toBeNull();
  });
});

describe("extractReferencesByKeyword (sandbox fallback)", () => {
  it("maps a GPT lecture title to the Transformer paper first, deterministically", () => {
    const a = extractReferencesByKeyword("Let's build GPT: from scratch, in code, spelled out.");
    expect(a[0].title).toBe("Attention Is All You Need");
    expect(a.length).toBeLessThanOrEqual(5);
    expect(extractReferencesByKeyword("Let's build GPT: from scratch, in code, spelled out.")).toEqual(a);
  });
  it("puts quoted titles before concept matches and finds ResNet", () => {
    const r = extractReferencesByKeyword('We follow "Deep Residual Learning for Image Recognition" closely.');
    expect(r[0]).toMatchObject({ title: "Deep Residual Learning for Image Recognition", why: "cited by title in the source" });
    expect(r.filter((x) => x.title === "Deep Residual Learning for Image Recognition")).toHaveLength(1);
  });
  it("returns nothing for unrelated text", () => {
    expect(extractReferencesByKeyword("A recipe for banana bread")).toEqual([]);
  });
});

describe("composePack", () => {
  const real = new Set(["lets-build-gpt", "attention-is-all-you-need"]);
  const exists = (s: string) => real.has(s);
  const body = composePack({
    sourceTitle: "Let's build GPT", sourceUrl: "https://www.youtube.com/watch?v=kCc8FmEb1nY", sourceSlug: "lets-build-gpt",
    description: "We build a GPT from scratch. It follows the Transformer paper.",
    papers: [
      { slug: "attention-is-all-you-need", title: "Attention Is All You Need", why: "the Transformer", abstract: "We propose the Transformer.", alreadyHad: true },
      { slug: "invented-slug", title: "Fake Paper", why: "x", abstract: "y", alreadyHad: false },
    ],
  }, exists);

  it("cites only slugs that exist", () => {
    const cited = citedSlugs(body);
    expect(cited.length).toBeGreaterThan(0);
    expect(cited.every((s) => real.has(s))).toBe(true);
    expect(body).not.toContain("Fake Paper");
  });
  it("has the reading order, key ideas and check-yourself sections", () => {
    expect(body).toContain("## Reading order");
    expect(body).toContain("## 3 key ideas");
    expect(body).toContain("## Check yourself");
    expect(body).toContain("Already in your library.");
  });
  it("every bullet in key ideas and questions carries a citation", () => {
    const bullets = body.split("\n").filter((l) => l.startsWith("- "));
    expect(bullets.every((l) => /\[\[[a-z0-9-]+\]\]$/.test(l))).toBe(true);
  });
});
