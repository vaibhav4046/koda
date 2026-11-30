import { describe, expect, it } from "vitest";
import type { RunSummary } from "@/lib/types";
import { composeGreeting, splitForSpeech, toSpeakable } from "@/lib/voice";

const run = (filed: string[], startedAt: string): RunSummary => ({
  runId: "r", trigger: "schedule", startedAt, status: "completed", filed, skipped: 0, blocked: 0, llmCalls: 0, tokens: 0, costUsd: 0,
});

describe("voice helpers", () => {
  it("never speaks citations, links or markdown", () => {
    const spoken = toSpeakable("**Short answer:** it drops in the middle [lost-in-the-middle#0]. See https://arxiv.org/abs/2307.03172 【memgpt#1】");
    expect(spoken).toBe("Short answer: it drops in the middle. See");
  });

  it("splits into speakable sentences and merges tiny fragments", () => {
    expect(splitForSpeech("Yes. Models lose facts in the middle of long prompts. The start and end do fine. Want more?")).toEqual([
      "Yes. Models lose facts in the middle of long prompts.",
      "The start and end do fine. Want more?",
    ]);
  });

  it("greets from the real last run and an upcoming deadline", () => {
    const now = new Date("2026-11-30T12:00:00");
    const g = composeGreeting({
      lastRun: run(["a", "b", "c"], new Date("2026-11-30T07:30:00").toISOString()),
      filedTitles: ["Lost in the Middle: How Language Models Use Long Contexts", "B", "C"],
      deadlines: [{ id: "d", title: "Lit review: retrieval depth", due: "2026-12-02T09:00:00", kind: "assignment", linked: [] }],
      libraryCount: 12,
      now,
    });
    expect(g).toBe("Hey. I went through this morning's papers and saved three for you. One of them, Lost in the Middle, looks worth a look. Heads up, your assignment on retrieval depth is due in two days. Want the quick version?");
    expect(g.split(/\s+/).length).toBeLessThan(45);
  });

  it("does not claim a sweep that filed nothing", () => {
    const g = composeGreeting({ lastRun: run([], new Date().toISOString()), filedTitles: [], deadlines: [], libraryCount: 4 });
    expect(g).toBe("Hey. You've got four papers in your library. What's on your mind?");
  });
});
