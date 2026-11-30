/** `npm run evals:golden [-- --live]`: golden answer eval -> traces/golden-eval.json (sandbox, default) or golden-eval-live.json. */
import { loadEnv } from "../src/lib/fsio";
import { runGoldenEval } from "../src/lib/evals/golden";

loadEnv();
const live = process.argv.includes("--live") && process.env.KODA_FORCE_SANDBOX !== "1";
const { summary, rows } = await runGoldenEval({ live });
for (const r of rows) {
  if (r.abstainPass !== undefined) {
    process.stdout.write(`${r.id}  abstain ${r.abstainPass ? "pass" : "FAIL"}  "${r.answer.slice(0, 70)}"\n`);
    continue;
  }
  const miss = r.missingFacts.length ? `  missing: ${r.missingFacts.join(", ")}` : "";
  process.stdout.write(`${r.id}  recall@${r.k} ${r.recallAtK}  citeP ${r.citationPrecision}  facts ${r.keyFactCoverage}  faith ${r.faithfulness}  ${r.packedTokens} tok  ${r.latencyMs}ms${miss}\n`);
}
process.stdout.write(`\n${JSON.stringify(summary, null, 2)}\n-> traces/${live ? "golden-eval-live.json" : "golden-eval.json"}\n`);
