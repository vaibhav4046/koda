import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readAudit } from "@/lib/safety/audit";
import type { VaultNote } from "@/lib/types";
import { getNote, writeNote, type NewNote } from "@/lib/vault/obsidian";
import { fileAnswer } from "@/lib/wiki/answers";
import { integrateSource } from "@/lib/wiki/compile";
import { claimTension } from "@/lib/wiki/concepts";
import { computeLint } from "@/lib/wiki/lint";
import { newWikiRun, readPage, wikiPaths, writeRaw } from "@/lib/wiki/store";
import { useTempRoot } from "./helpers";

const note = (slug: string, title: string, tags: string[], claims: string[]): NewNote => ({
  slug, title, authors: ["A. Author"], publishedAt: "2026-11-01", source: "arxiv", tags, status: "unread", validFrom: "2026-11-01",
  validUntil: null, noveltyDelta: 1, filedAt: "2026-11-30T00:00:00Z", summary: `${title} studies retrieval.`,
  body: `# ${title}\n\n## TL;DR\n${title} studies retrieval.\n\n## Key claims\n${claims.map((c) => `- ${c}`).join("\n")}\n`,
});

const filed = (n: NewNote): VaultNote => {
  writeNote(n);
  return getNote(n.slug) as VaultNote;
};

beforeAll(() => {
  process.env.KODA_LLM_DISABLED = "1";
});
afterAll(() => {
  delete process.env.KODA_LLM_DISABLED;
});

describe("raw layer", () => {
  useTempRoot();

  it("writes a raw source once and blocks the second write", () => {
    const run = newWikiRun("test", false);
    expect(writeRaw(run, "paper-a", "original").written).toBe(true);
    const second = writeRaw(run, "paper-a", "tampered");
    expect(second.written).toBe(false);
    expect(second.reason).toMatch(/immutable/);
    expect(fs.readFileSync(path.join(wikiPaths.raw(), "paper-a.md"), "utf8")).toBe("original");
    expect(readAudit().at(-1)).toMatchObject({ action: "raw_overwrite", decision: "BLOCK" });
  });
});

describe("integrateSource", () => {
  useTempRoot();

  it("creates then updates a concept page, rebuilds index.md and appends log.md", async () => {
    const a = filed(note("paper-a", "Retrieval-augmented generation at scale", ["rag"], ["RAG reaches 92% accuracy on NaturalQuestions."]));
    const r1 = await integrateSource(a, newWikiRun("test", false));
    expect(r1.concepts).toContain("rag");
    const b = filed(note("paper-b", "Revisiting RAG baselines", ["rag"], ["RAG reaches 61% accuracy on NaturalQuestions."]));
    const r2 = await integrateSource(b, newWikiRun("test", false));
    expect(r2.tensions).toBe(1);

    const page = readPage(wikiPaths.concepts(), "rag");
    expect(page?.data.sources).toEqual(["[[paper-a]]", "[[paper-b]]"]);
    expect(page?.data.contradictions).toBe(1);
    expect(page?.body).toContain("## Synthesis");
    expect(page?.body).toMatch(/\[\[paper-a\]\] reports .*; \[\[paper-b\]\] reports/);

    const index = fs.readFileSync(wikiPaths.index(), "utf8");
    expect(index).toMatch(/## Concepts\n- \[\[rag\]\] — .*\(2 sources, 1 tensions\)/);
    expect(index).toContain("## Sources\n- [[paper-a]]");
    const today = new Date().toISOString().slice(0, 10);
    expect(fs.readFileSync(wikiPaths.log(), "utf8")).toContain(`## [${today}] ingest | Revisiting RAG baselines`);
  });

  it("files an answer with [[source]] links and lists it in the index", async () => {
    const a = filed(note("paper-a", "Retrieval-augmented generation at scale", ["rag"], ["RAG helps."]));
    await integrateSource(a, newWikiRun("test", false));
    const slug = fileAnswer("Does RAG help?", { answer: "Yes, it helps. [concept-rag#0] [paper-a#1]", citations: [
      { id: "concept-rag#0", slug: "concept-rag", title: "Concept: RAG" }, { id: "paper-a#1", slug: "paper-a", title: "Paper A" },
    ] }, newWikiRun("test", false));
    const page = readPage(wikiPaths.answers(), slug);
    expect(page?.body).toContain("Yes, it helps. [[rag]] [[paper-a]]");
    expect(fs.readFileSync(wikiPaths.index(), "utf8")).toContain(`- [[${slug}]] — Does RAG help?`);
  });
});

describe("lint", () => {
  useTempRoot();

  it("finds an orphan and a broken link", () => {
    writeNote(note("lonely", "A lonely note", [], ["Nothing links here."]));
    writeNote({ ...note("linker", "Linker", [], ["x"]), body: "# Linker\n\nSee [[does-not-exist]] and [[lonely-friend]].\n" });
    const f = computeLint();
    expect(f.orphans).toContain("lonely");
    expect(f.brokenLinks).toContainEqual({ page: "linker", target: "does-not-exist" });
  });
});

describe("claimTension", () => {
  it("flags a numeric disagreement on a shared metric", () => {
    expect(claimTension("Self-RAG reaches 92% accuracy on PopQA.", "Self-RAG reaches 61% accuracy on PopQA.")).toMatchObject({ kind: "numeric" });
  });

  it("ignores close numbers and unrelated claims", () => {
    expect(claimTension("Self-RAG reaches 92% accuracy on PopQA.", "Self-RAG reaches 90% accuracy on PopQA.")).toBeNull();
    expect(claimTension("Speculative decoding gives a 2x speedup.", "Memory agents improve recall.")).toBeNull();
  });
});

describe("inbox triage", () => {
  useTempRoot();

  it("proposes filing via approval, files on approve, and never re-proposes", async () => {
    const { triageInbox, inboxDir } = await import("@/lib/wiki/inbox");
    const { decideApproval } = await import("@/lib/safety/approvals");
    fs.mkdirSync(inboxDir(), { recursive: true });
    fs.writeFileSync(path.join(inboxDir(), "rough-rag-idea.md"), "# Rough RAG idea\n\nRetrieval-augmented generation with a reranker might help long context.\n");
    const first = triageInbox();
    expect(first.proposals).toHaveLength(1);
    expect(first.proposals[0].tags).toContain("rag");
    expect(fs.existsSync(path.join(inboxDir(), "rough-rag-idea.md"))).toBe(true);
    expect(triageInbox().proposals).toHaveLength(0);
    expect(decideApproval(first.proposals[0].approvalId, "approve").ok).toBe(true);
    expect(getNote(first.proposals[0].slug)?.tags).toContain("inbox");
    expect(fs.existsSync(path.join(inboxDir(), "rough-rag-idea.md"))).toBe(false);
  });
});

describe("expandAliases", () => {
  it("adds the other names of a mentioned concept and leaves other queries alone", async () => {
    const { expandAliases } = await import("@/lib/context/aliases");
    expect(expandAliases("How does RAG work?")).toContain("retrieval-augmented generation");
    expect(expandAliases("quantum annealing")).toBe("quantum annealing");
  });
});
