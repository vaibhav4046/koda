import { describe, expect, it } from "vitest";
import { applySignal, emptyProfile } from "@/lib/context/cognition";
import { HarnessSchema, blockedBy, buildHarness, loadHarness, rebuildHarness, routeFor } from "@/lib/context/harness";
import { paper, useTempRoot } from "./helpers";

const liked = (n: number) => paper(`l${n}`, `Retrieval augmented generation study ${n}`, ["rag", "retrieval"], "retrieval augmented generation grounding citations");
const disliked = (n: number) => paper(`d${n}`, `Robot locomotion ${n}`, ["robotics"], "robot locomotion legged control");

describe("personalised harness", () => {
  useTempRoot();

  it("builds a schema-valid declarative harness from the profile", () => {
    let p = emptyProfile();
    for (let i = 0; i < 4; i++) p = applySignal(p, liked(i), "like");
    p = applySignal(p, disliked(0), "dislike");
    const h = buildHarness(p, [], 1);
    expect(HarnessSchema.safeParse(h).success).toBe(true);
    expect(h.keep.blockTopics).toContain("robotics");
    expect(blockedBy(h, "Robot arms robotics")).toBe("robotics");
    expect(h.guidance.length).toBeLessThanOrEqual(5);
    expect(routeFor(h, "how does retrieval work").depth).toBe("deep");
  });

  it("adopts the first harness and gates later ones on held-out NDCG@5", () => {
    let p = emptyProfile();
    for (let i = 0; i < 15; i++) p = applySignal(p, i % 2 ? disliked(i) : liked(i), i % 2 ? "dislike" : "like");
    expect(rebuildHarness(p, []).gate).toBe("initial");
    const second = rebuildHarness(p, []);
    expect(["improved", "kept-old"]).toContain(second.gate);
    if (second.gate === "kept-old") expect(second.newScore ?? 0).toBeLessThanOrEqual(second.oldScore ?? 0);
    expect(loadHarness()?.heldOut?.gate).toBe(second.gate);
  });
});
