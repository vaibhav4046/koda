import { describe, expect, it } from "vitest";
import { emptyProfile } from "@/lib/context/cognition";
import { dedupeAgainstVault, preloadNote, rankForPreload, topicFor } from "@/lib/library/preload";
import { evaluateAction } from "@/lib/safety/policy";
import type { VaultNote } from "@/lib/types";
import { paper, useTempRoot } from "./helpers";

const note = (slug: string, title: string, extra: Partial<VaultNote> = {}): VaultNote => ({
  slug, title, authors: [], publishedAt: "2026-01-01", source: "arxiv", tags: ["retrieval"], status: "unread", validFrom: "2026-01-01",
  validUntil: null, noveltyDelta: 1, filedAt: "2026-01-01", summary: "", body: "", links: [], backlinks: [], ...extra,
});

const vault = [note("dense-retrieval", "Dense Retrieval for QA", { arxivId: "2401.00001" }), note("doi-paper", "Some DOI paper", { doi: "10.1/ABC" })];
const topics = ["retrieval-augmented generation", "long context", "reasoning"];

describe("library preload selection", () => {
  // Isolated root: the real workspace kill switch must not leak into policy checks.
  useTempRoot();
  it("dedupes against the vault by arxivId, doi and title, and within the pool", () => {
    const pool = [
      paper("a", "Totally new paper", [], "abstract", { arxivId: "2401.00001" }),
      paper("b", "Another", [], "abstract", { doi: "10.1/abc" }),
      paper("c", "dense retrieval for QA!", [], "abstract"),
      paper("d", "Fresh long context work", [], "abstract", { arxivId: "2411.11111" }),
      paper("e", "Fresh long context work (dup)", [], "abstract", { arxivId: "2411.11111" }),
      paper("f", "No abstract", [], "   "),
    ];
    expect(dedupeAgainstVault(pool, vault).map((p) => p.id)).toEqual(["d"]);
  });

  it("ranks taste-matching papers above off-topic ones and labels their shelf", () => {
    const pool = [
      paper("x", "Robot grasping with tactile sensing", ["robotics"], "robot grasping tactile manipulation"),
      paper("y", "Retrieval-augmented generation for long context reasoning", ["rag"], "retrieval augmented generation long context reasoning benchmark"),
    ];
    const picks = rankForPreload(pool, emptyProfile(), vault, topics);
    expect(picks[0].paper.id).toBe("y");
    expect(topicFor(picks[0].paper, topics)).toBe("retrieval-augmented generation");
  });

  it("composes an honest extractive note tagged preloaded with real source", () => {
    const p = paper("z", "Memory for agents", ["agents"], "We propose a memory module. It improves recall by 12%.", { source: "huggingface" });
    const n = preloadNote(p, "reasoning", vault, topics);
    expect(n.source).toBe("huggingface");
    expect(n.tags).toContain("preloaded");
    expect(n.tags[0]).toBe("reasoning");
    expect(n.body).toMatch(/Preloaded by the operator/);
    expect(n.body).not.toMatch(/Filed by KODA/);
  });

  it("bulk_preload is operator-only and capped at 300", () => {
    expect(evaluateAction({ action: "bulk_preload", actor: "operator", target: "x", runIngests: 10 }).verdict).toBe("ALLOW");
    expect(evaluateAction({ action: "bulk_preload", actor: "scout", target: "x" }).verdict).toBe("BLOCK");
    expect(evaluateAction({ action: "bulk_preload", actor: "operator", target: "x", runIngests: 300 }).verdict).toBe("BLOCK");
    expect(evaluateAction({ action: "bulk_preload", actor: "operator", target: "x", riskScore: 0.9 }).verdict).toBe("BLOCK");
  });
});
