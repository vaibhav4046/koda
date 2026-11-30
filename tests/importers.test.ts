import { describe, expect, it } from "vitest";
import { parseBibtex } from "@/lib/importers/bibtex";
import { parseRis } from "@/lib/importers/ris";
import { parseTakeout } from "@/lib/importers/takeout";

const NOW = Date.parse("2026-11-30T00:00:00Z");

describe("takeout parser", () => {
  const history = JSON.stringify([
    { title: "Watched Speculative decoding explained: faster LLM inference", time: "2026-11-20T10:00:00Z" },
    { title: "Watched CUDA kernels for LLM inference", time: "2026-11-01T10:00:00Z" },
    { title: "Watched Best pasta recipe ever", time: "2026-11-25T10:00:00Z" },
    { title: "Watched Paged attention and LLM inference serving", time: "2024-11-01T10:00:00Z" },
    { title: "Watched https://www.youtube.com/watch?v=removed" },
    { titleUrl: "no title" },
  ]);

  it("keeps only science/tech titles and counts all entries", () => {
    const r = parseTakeout(history, NOW);
    expect(r).toMatchObject({ kind: "takeout", total: 6, kept: 3, ids: [] });
  });

  it("extracts topics, recency-weighted", () => {
    const topics = parseTakeout(history, NOW).topics.map((t) => t.topic);
    expect(topics).toContain("inference");
    expect(topics).toContain("llm");
    expect(topics).not.toContain("pasta");
    expect(topics).not.toContain("watched");
  });

  it("rejects non-array JSON", () => {
    expect(() => parseTakeout("{}")).toThrow(/array/);
    expect(() => parseTakeout("not json")).toThrow(/JSON/);
  });
});

describe("bibtex parser", () => {
  const bib = `
@comment{ignored}
@article{leviathan2023,
  title = {Fast Inference from Transformers via {Speculative} Decoding},
  author = {Leviathan, Yaniv and Kalman, Matan},
  journal = {arXiv preprint arXiv:2211.17192},
  year = 2023,
  keywords = {inference, decoding}
}
@inproceedings{kwon2023,
  title = "Efficient Memory Management for Large Language Model Serving with PagedAttention",
  booktitle = {SOSP},
  doi = {10.1145/3600006.3613165}
}
@misc{notitle, author = {X}}
`;

  it("parses entries, skipping @comment, and maps arXiv/DOI ids", () => {
    const r = parseBibtex(bib);
    expect(r.total).toBe(3);
    expect(r.kept).toBe(2);
    expect(r.ids).toEqual(["arxiv:2211.17192", "doi:10.1145/3600006.3613165"]);
    expect(r.topics.length).toBeGreaterThan(0);
  });
});

describe("ris parser", () => {
  const ris = [
    "TY  - JOUR", "TI  - Retrieval-Augmented Generation for Knowledge-Intensive NLP", "KW  - retrieval", "JO  - NeurIPS", "UR  - https://arxiv.org/abs/2005.11401", "ER  - ",
    "TY  - CONF", "T1  - Dense Passage Retrieval for Open-Domain QA", "KW  - retrieval", "DO  - 10.18653/v1/2020.emnlp-main.550", "ER  - ",
  ].join("\r\n");

  it("parses records with titles, keywords and ids", () => {
    const r = parseRis(ris);
    expect(r).toMatchObject({ kind: "ris", total: 2, kept: 2 });
    expect(r.ids).toEqual(["arxiv:2005.11401", "doi:10.18653/v1/2020.emnlp-main.550"]);
    expect(r.topics[0].topic).toBe("retrieval");
  });
});
