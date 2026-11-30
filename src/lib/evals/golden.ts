/**
 * Golden answer eval over the seeded papers (data/golden.json). Per question and in aggregate:
 * retrieval recall@k (expected slugs in the packed context), citation precision, key-fact coverage,
 * faithfulness (the citation verifier), packed tokens and latency. Sandbox mode is deterministic and keyless.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import goldenFile from "../../../data/golden.json";
import { answerQuestion } from "../answer";
import { runFunnel } from "../context/funnel";
import { loadHarness, routeFor } from "../context/harness";
import { p, withSandbox, writeJson } from "../fsio";
import { listNotes } from "../vault/obsidian";
import { seedVault } from "../vault/seed";
import { wikiCorpus } from "../wiki/corpus";

/** `abstain: true` items are off-vault: they pass only when the answer cites nothing. */
export interface GoldenItem { id: string; question: string; expectedSlugs: string[]; keyFacts: string[]; abstain?: boolean }

export interface GoldenRow {
  id: string; question: string; provider: string; answer: string;
  k: number; recallAtK: number; citationPrecision: number; keyFactCoverage: number; missingFacts: string[];
  faithfulness: number; packedTokens: number; latencyMs: number;
  /** Set only on abstain items: true when the answer cited nothing. */
  abstainPass?: boolean;
}

export interface GoldenSummary {
  mode: "sandbox" | "live"; provider: string; questions: number;
  recallAtK: number; citationPrecision: number; keyFactCoverage: number; faithfulness: number;
  /** Off-vault questions answered with zero citations / off-vault questions. */
  abstentionQuestions: number; abstentionAccuracy: number;
  meanPackedTokens: number; meanLatencyMs: number; p50LatencyMs: number;
}

export interface GoldenReport { summary: GoldenSummary; rows: GoldenRow[]; ranAt: string }

export const GOLDEN: GoldenItem[] = (goldenFile as { items: GoldenItem[] }).items;

const round = (n: number): number => Number(n.toFixed(3));
const mean = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9.%]+/g, " ");
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Case-insensitive contains; numeric facts must match as whole numbers ("1.4" does not match "21.4"). */
export function hasFact(answer: string, fact: string): boolean {
  const a = norm(answer);
  const f = norm(fact).trim();
  if (/^\d/.test(f)) return new RegExp(`(?<![\\d.])${escape(f)}(?![\\d])`).test(a);
  return a.includes(f);
}

export function scoreRow(item: GoldenItem, packedSlugs: string[], citedSlugs: string[], answer: string): Pick<GoldenRow, "recallAtK" | "citationPrecision" | "keyFactCoverage" | "missingFacts"> {
  const packed = new Set(packedSlugs);
  const expected = new Set(item.expectedSlugs);
  const missingFacts = item.keyFacts.filter((f) => !hasFact(answer, f));
  return {
    recallAtK: round(item.expectedSlugs.filter((s) => packed.has(s)).length / item.expectedSlugs.length),
    citationPrecision: citedSlugs.length ? round(citedSlugs.filter((s) => expected.has(s)).length / citedSlugs.length) : 0,
    keyFactCoverage: round((item.keyFacts.length - missingFacts.length) / item.keyFacts.length),
    missingFacts,
  };
}

async function evalItem(item: GoldenItem): Promise<GoldenRow> {
  // Same retrieval path answerQuestion uses, so recall@k measures exactly the context the model sees.
  const { pack } = runFunnel(item.question, wikiCorpus(item.question, listNotes()), routeFor(loadHarness(), item.question));
  const a = await answerQuestion(item.question);
  if (item.abstain) {
    return {
      id: item.id, question: item.question, provider: a.provider, answer: a.answer, k: pack.length,
      recallAtK: 0, citationPrecision: 0, keyFactCoverage: 0, missingFacts: [],
      faithfulness: a.faithfulness, packedTokens: a.telemetry.packedTokens, latencyMs: a.latencyMs, abstainPass: a.citations.length === 0,
    };
  }
  return {
    id: item.id, question: item.question, provider: a.provider, answer: a.answer, k: pack.length,
    ...scoreRow(item, pack.map((c) => c.slug), a.citations.map((c) => c.slug), a.answer),
    faithfulness: a.faithfulness, packedTokens: a.telemetry.packedTokens, latencyMs: a.latencyMs,
  };
}

/** Quality metrics average over answerable items only; abstain items feed abstentionAccuracy. */
export function summarize(allRows: GoldenRow[], mode: GoldenSummary["mode"]): GoldenSummary {
  const rows = allRows.filter((r) => r.abstainPass === undefined);
  const off = allRows.filter((r) => r.abstainPass !== undefined);
  const lat = rows.map((r) => r.latencyMs).sort((x, y) => x - y);
  return {
    mode, provider: [...new Set(rows.map((r) => r.provider))].join("+"), questions: rows.length,
    recallAtK: round(mean(rows.map((r) => r.recallAtK))), citationPrecision: round(mean(rows.map((r) => r.citationPrecision))),
    keyFactCoverage: round(mean(rows.map((r) => r.keyFactCoverage))), faithfulness: round(mean(rows.map((r) => r.faithfulness))),
    abstentionQuestions: off.length, abstentionAccuracy: round(mean(off.map((r) => (r.abstainPass ? 1 : 0)))),
    meanPackedTokens: Math.round(mean(rows.map((r) => r.packedTokens))), meanLatencyMs: Math.round(mean(lat)),
    p50LatencyMs: lat.length ? lat[Math.floor((lat.length - 1) / 2)] : 0,
  };
}

/** Runs every golden item in a fresh seeded sandbox vault; `live` lets the configured LLM answer. */
export async function runGoldenEval(opts: { live?: boolean } = {}): Promise<GoldenReport> {
  const mode = opts.live ? "live" : "sandbox";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "koda-golden-"));
  try {
    const rows = await withSandbox({ root: dir, llmDisabled: !opts.live }, async () => {
      seedVault();
      const out: GoldenRow[] = [];
      for (const item of GOLDEN) out.push(await evalItem(item));
      return out;
    });
    const report: GoldenReport = { summary: summarize(rows, mode), rows, ranAt: new Date().toISOString() };
    writeJson(p("traces", mode === "live" ? "golden-eval-live.json" : "golden-eval.json"), report);
    return report;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
