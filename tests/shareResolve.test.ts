import { describe, expect, it } from "vitest";
import { resolveShare } from "@/lib/share/resolve";

describe("share target resolver", () => {
  it("maps arXiv, Hugging Face and arXiv-DOI links to papers", () => {
    expect(resolveShare({ url: "https://arxiv.org/pdf/2211.17192v2" })).toMatchObject({ kind: "paper", arxivId: "2211.17192" });
    expect(resolveShare({ text: "look at this https://huggingface.co/papers/2501.00001 wow" })).toMatchObject({ kind: "paper", arxivId: "2501.00001" });
    expect(resolveShare({ url: "https://doi.org/10.48550/arXiv.2309.06180" })).toMatchObject({ kind: "paper", arxivId: "2309.06180" });
  });

  it("saves other http(s) links as a web source note", () => {
    const r = resolveShare({ title: "A blog", url: "https://example.com/post", text: "https://example.com/post great read" });
    expect(r).toMatchObject({ kind: "web", title: "A blog", url: "https://example.com/post" });
    expect(r && r.kind === "web" && r.note).toContain("great read");
  });

  it("rejects non-http(s) links", () => {
    expect(resolveShare({ url: "javascript:alert(1)" })).toBeNull();
    expect(resolveShare({ text: "no link here" })).toBeNull();
  });
});
