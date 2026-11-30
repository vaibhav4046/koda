/** Eval regression gate: the sandbox golden eval must not slip below the recorded baseline. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { answerQuestion } from "@/lib/answer";
import { runGoldenEval } from "@/lib/evals/golden";
import { withSandbox } from "@/lib/fsio";
import { readAudit } from "@/lib/safety/audit";
import { seedVault } from "@/lib/vault/seed";

/** Sandbox citation precision on 2026-11-30 (traces/golden-eval.json). */
const CITATION_PRECISION_BASELINE = 0.6;

/** Outer sandbox so the eval's trace write lands in a temp dir, not the repo's traces/. */
async function inTempRoot<T>(fn: () => Promise<T>): Promise<T> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "koda-gate-"));
  try {
    return await withSandbox({ root: dir, llmDisabled: true }, fn);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe("golden eval gate", () => {
  it("keeps recall, faithfulness, citation precision and abstention at baseline", async () => {
    const { summary } = await inTempRoot(() => runGoldenEval());
    expect(summary.recallAtK).toBeGreaterThanOrEqual(1);
    expect(summary.faithfulness).toBeGreaterThanOrEqual(0.95);
    expect(summary.citationPrecision).toBeGreaterThanOrEqual(CITATION_PRECISION_BASELINE - 0.05);
    expect(summary.abstentionAccuracy).toBe(1);
  });

  it("abstains, cites nothing and audits ABSTAIN for an off-vault question", async () => {
    const { text, voice, audit } = await inTempRoot(async () => {
      seedVault();
      const text = await answerQuestion("Who painted the Mona Lisa?");
      const voice = await answerQuestion("Who painted the Mona Lisa?", { mode: "voice" });
      return { text, voice, audit: readAudit() };
    });
    expect(text.citations).toEqual([]);
    expect(text.answer).toMatch(/no evidence/);
    expect(voice.answer).toMatch(/My notes don't cover that yet/);
    expect(audit.filter((e) => e.decision === "ABSTAIN")).toHaveLength(2);
  });
});
