import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { addToDaily, createNotebook, DAILY_ID, deleteNotebook, fileIntoNotebooks, getNotebook, listNotebooks, matchesWatch, updateNotebook } from "@/lib/notebooks";
import { decideApproval, requestApproval } from "@/lib/safety/approvals";
import { extractiveCards, extractiveQuiz } from "@/lib/study";
import type { PackedChunk } from "@/lib/context/pack";
import { useTempRoot } from "./helpers";

useTempRoot();

const note = (slug: string, title: string, tags: string[]) => ({ slug, title, tags });

describe("notebook store", () => {
  it("creates, reads, patches and deletes without touching vault notes", () => {
    const nb = createNotebook({ title: "Long-context RAG", slugs: ["memgpt", "memgpt"], watchTopic: "long-context" });
    expect(nb.slugs).toEqual(["memgpt"]);
    expect(getNotebook(nb.id)?.title).toBe("Long-context RAG");

    const patched = updateNotebook(nb.id, { addSlugs: ["self-rag"], removeSlugs: ["memgpt"], watchTopic: null });
    expect(patched?.slugs).toEqual(["self-rag"]);
    expect(patched?.watchTopic).toBeUndefined();
    expect(updateNotebook("nb_missing", { title: "x" })).toBeNull();

    expect(deleteNotebook(nb.id)).toBe(true);
    expect(getNotebook(nb.id)).toBeNull();
    expect(deleteNotebook(nb.id)).toBe(false);
  });

  it("persists to .koda/notebooks.json", () => {
    createNotebook({ title: "Agents" });
    const file = path.join(process.env.KODA_ROOT as string, ".koda", "notebooks.json");
    expect(JSON.parse(fs.readFileSync(file, "utf8"))).toHaveLength(listNotebooks().length);
  });
});

describe("Daily Curiosity", () => {
  it("is built in, pinned first, cannot be deleted, and keeps the newest papers first", () => {
    createNotebook({ title: "Agents" });
    const list = listNotebooks();
    expect(list[0].id).toBe(DAILY_ID);
    expect(deleteNotebook(DAILY_ID)).toBe(false);

    fileIntoNotebooks([note("old", "Old", [])]);
    addToDaily(["liked", "old"]);
    expect(getNotebook(DAILY_ID)?.slugs).toEqual(["liked", "old"]);
  });

  it("deletes a notebook only once a human approves, leaving notes alone", () => {
    const nb = createNotebook({ title: "Scratch", slugs: ["memgpt"] });
    const approval = requestApproval({ action: "delete_notebook", target: nb.id, reason: "test", requestedBy: "operator" });
    expect(getNotebook(nb.id)).not.toBeNull();
    expect(decideApproval(approval.id, "approve").ok).toBe(true);
    expect(getNotebook(nb.id)).toBeNull();
  });
});

describe("watch topics", () => {
  it("matches on an exact tag or on every topic word in title and tags", () => {
    expect(matchesWatch("long-context", note("a", "Anything", ["long-context"]))).toBe(true);
    expect(matchesWatch("long-context RAG", note("b", "Lost in the middle", ["long", "context", "rag"]))).toBe(true);
    expect(matchesWatch("long-context RAG", note("c", "Memory for agents", ["memory", "long-context"]))).toBe(false);
    expect(matchesWatch("  ", note("d", "x", ["x"]))).toBe(false);
  });

  it("files swept notes into matching notebooks once and records them as watch additions", () => {
    const rag = createNotebook({ title: "RAG", watchTopic: "rag" });
    const other = createNotebook({ title: "Vision", watchTopic: "vision" });
    const filed = [note("self-rag", "Self-RAG", ["rag"]), note("memgpt", "MemGPT", ["memory"])];

    expect(fileIntoNotebooks(filed)).toEqual([
      { title: "Daily Curiosity", slugs: ["self-rag", "memgpt"] },
      { title: "RAG", slugs: ["self-rag"] },
    ]);
    expect(getNotebook(rag.id)?.watchAdded?.map((w) => w.slug)).toEqual(["self-rag"]);
    expect(getNotebook(other.id)?.slugs).toEqual([]);
    expect(fileIntoNotebooks(filed)).toEqual([]);
  });
});

const chunk = (id: string, title: string, text: string): PackedChunk => ({ id, slug: id.split("#")[0], title, text, score: 1, tokens: 40, trimmed: false });

const pack = [
  chunk("memgpt#0", "MemGPT", "MemGPT treats the context window like virtual memory for language agents. It pages information between tiers using interrupts."),
  chunk("self-rag#0", "Self-RAG", "Self-RAG trains a retriever-augmented generator to critique its own outputs. Reflection tokens decide when retrieval is necessary."),
  chunk("lost#0", "Lost in the Middle", "Language models struggle to use information placed in the middle of long contexts. Performance follows a characteristic U-shaped curve."),
];

describe("study extractive fallback", () => {
  it("builds cloze flashcards that cite a chunk in the pack", () => {
    const cards = extractiveCards(pack);
    expect(cards.length).toBeGreaterThanOrEqual(3);
    for (const c of cards) {
      expect(c.front).toContain("_____");
      expect(pack.map((p) => p.id)).toContain(c.cite);
      expect(c.back.length).toBeGreaterThan(0);
    }
  });

  it("builds multiple-choice questions whose answer index points at the blanked term", () => {
    const quiz = extractiveQuiz(pack);
    expect(quiz.length).toBeGreaterThanOrEqual(3);
    for (const q of quiz) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.explain).toContain(q.options[q.answer]);
      expect(pack.map((p) => p.id)).toContain(q.cite);
    }
  });
});
