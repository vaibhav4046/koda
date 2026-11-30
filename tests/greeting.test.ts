import { describe, expect, it } from "vitest";
import { AVATAR_IDS } from "@/lib/avatars";
import { buildGreeting, speakableTitle } from "@/lib/greeting";
import type { CallOrigin, FocusPaper } from "@/lib/greeting";
import type { RunSummary } from "@/lib/types";
import { composeGreeting } from "@/lib/voice";

const paper = (slug: string, title: string): FocusPaper => ({ slug, title, summary: "A summary [x#0] with https://example.com" });
const focus = [
  paper("lost-in-the-middle-how-language-models-use-long-contexts", "Lost in the Middle: How Language Models Use Long Contexts"),
  paper("self-rag-learning-to-retrieve-generate-and-critique", "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection"),
  paper("a-very-long-title-without-any-subtitle-at-all-here", "A Very Long Title Without Any Subtitle At All Here About [Retrieval] #Agents https://arxiv.org/abs/1"),
];
const run: RunSummary = {
  runId: "r", trigger: "schedule", startedAt: new Date("2026-11-30T07:30:00").toISOString(), status: "completed",
  filed: ["a", "b"], skipped: 0, blocked: 0, llmCalls: 0, tokens: 0, costUsd: 0,
};
const deadlines = [{ id: "d", title: "Lit review: retrieval depth", due: "2026-12-02T09:00:00", kind: "assignment" as const, linked: [] }];
const now = new Date("2026-11-30T12:00:00");
const sentences = (s: string): number => (s.match(/[^.!?]+[.!?]+/g) ?? []).length;

function expectSpeakable(g: string): void {
  expect(g.length).toBeLessThanOrEqual(220);
  expect(sentences(g)).toBeGreaterThanOrEqual(1);
  expect(sentences(g)).toBeLessThanOrEqual(3);
  for (const bad of ["[", "]", "#", "http", "*"]) expect(g).not.toContain(bad);
  for (const f of focus) expect(g).not.toContain(f.slug);
}

describe("buildGreeting", () => {
  const focused: CallOrigin[] = ["paper", "stack", "notebook"];
  for (const origin of focused) {
    for (const avatar of AVATAR_IDS) {
      it(`${origin} / ${avatar}: short, plain, no ids`, () => {
        const g = buildGreeting({ avatar, origin, focus, lastRun: run, deadlines, now });
        expectSpeakable(g);
        expect(g).toContain("Lost in the Middle");
        expect(g).not.toContain("How Language Models");
      });
    }
  }

  it("stack says the real count", () => {
    expect(buildGreeting({ avatar: "otto", origin: "stack", focus, deadlines })).toContain("three papers");
    expect(buildGreeting({ avatar: "otto", origin: "stack", focus: focus.slice(0, 2), deadlines })).toContain("two papers");
  });

  it("notebook references its sources", () => {
    expect(buildGreeting({ avatar: "vera", origin: "notebook", focus, deadlines })).toContain("three sources");
  });

  it("trims long titles to six words and strips brackets, hashes and links", () => {
    expect(speakableTitle(focus[2].title)).toBe("A Very Long Title Without Any");
    expect(speakableTitle("[x#0] #Agents: a survey")).toBe("Agents");
  });

  it("topbar (and no origin, and focus with no known papers) keeps the morning-sweep greeting exactly", () => {
    const filedTitles = ["Lost in the Middle: How Language Models Use Long Contexts", "B"];
    const before = composeGreeting({ lastRun: run, filedTitles, deadlines, libraryCount: 12, now, avatar: "otto" });
    expect(before).toBe("Hey, it's Otto. I went through this morning's papers and saved two for you. One of them, Lost in the Middle, looks worth a look. Heads up, your assignment on retrieval depth is due in two days. Want the one thing that matters first?");
    const common = { avatar: "otto", lastRun: run, deadlines, filedTitles, libraryCount: 12, now };
    expect(buildGreeting({ ...common, origin: "topbar", focus })).toBe(before);
    expect(buildGreeting({ ...common, focus: [] })).toBe(before);
    expect(buildGreeting({ ...common, origin: "paper", focus: [] })).toBe(before);
  });
});
