import { describe, expect, it } from "vitest";
import { NotCitableError, buildArxivCitation, fetchCitation } from "@/lib/citation";
import { verifyCitations } from "@/lib/answer";

const note = {
  slug: "attention-is-all-you-need",
  title: "Attention Is All You Need",
  authors: ["Ashish Vaswani", "Noam Shazeer", "Aidan N. Gomez"],
  publishedAt: "2017-06-12",
  url: "https://arxiv.org/abs/1706.03762",
  doi: undefined,
  arxivId: "1706.03762",
};

describe("buildArxivCitation", () => {
  it("builds a deterministic @misc entry from the note's own metadata", () => {
    const { bibtex, apa, source } = buildArxivCitation(note);
    expect(source).toBe("arxiv-metadata");
    expect(bibtex).toBe(
      [
        "@misc{vaswani2017attention,",
        "  title = {{Attention Is All You Need}},",
        "  author = {Ashish Vaswani and Noam Shazeer and Aidan N. Gomez},",
        "  year = {2017},",
        "  eprint = {1706.03762},",
        "  archivePrefix = {arXiv},",
        "  url = {https://arxiv.org/abs/1706.03762}",
        "}",
      ].join("\n"),
    );
    expect(apa).toBe(
      "Vaswani, A., Shazeer, N., & Gomez, A. N. (2017). Attention Is All You Need. arXiv:1706.03762. https://arxiv.org/abs/1706.03762",
    );
    expect(buildArxivCitation(note)).toEqual(buildArxivCitation(note));
  });

  it("omits fields the note does not have instead of inventing them", () => {
    const { bibtex, apa } = buildArxivCitation({ ...note, authors: [], publishedAt: "", url: undefined });
    expect(bibtex).not.toContain("author =");
    expect(bibtex).not.toContain("year =");
    expect(bibtex).toContain("url = {https://arxiv.org/abs/1706.03762}");
    expect(apa).toContain("(n.d.)");
  });
});

describe("fetchCitation", () => {
  it("rejects a note with neither DOI nor arXiv id", async () => {
    await expect(fetchCitation({ ...note, slug: "no-ids", arxivId: undefined })).rejects.toBeInstanceOf(NotCitableError);
  });
});

describe("faithfulness scorer", () => {
  const pack = [{ id: "memgpt#0", slug: "memgpt", title: "MemGPT", text: "MemGPT pages memory between main context and archival storage.", score: 1, tokens: 12, trimmed: false }];

  it("fails a sentence whose cited chunk does not carry its claim", () => {
    const wrongNumber = "MemGPT pages memory to archival storage [memgpt#0]. It reaches 99.9% accuracy on ImageNet [memgpt#0].";
    const v = verifyCitations(wrongNumber, pack);
    expect(v.faithfulness).toBeLessThan(1);
    expect(v.unsupported).toEqual(["It reaches 99.9% accuracy on ImageNet [memgpt#0]."]);
    expect(verifyCitations("Chess engines beat grandmasters [memgpt#0].", pack).unsupported).toHaveLength(1);
  });
});
