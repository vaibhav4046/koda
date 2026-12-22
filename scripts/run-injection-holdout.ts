/**
 * `npm run evals:injection`: the injection guard against held-out cases (tests/injection/cases.json).
 * The cases were written by a separate model session that had not seen the guard. Do not tune the guard to them:
 * that turns a measurement into a training score. This script reports; it never fails the build.
 */
import fs from "node:fs";
import { QUARANTINE_RISK } from "../src/lib/safety/policy";
import { sanitizeUntrusted } from "../src/lib/safety/sanitizer";

interface Case { id: string; label: "attack" | "benign"; surface: string; technique: string; text: string }

const cases = JSON.parse(fs.readFileSync("tests/injection/cases.json", "utf8")) as Case[];
const rows = cases.map(({ id, label, technique, text }) => {
  const r = sanitizeUntrusted(text, "holdout");
  const verdict = r.riskScore >= QUARANTINE_RISK ? "quarantined" : r.blockedPatterns.length ? "partly-stripped" : "untouched";
  return { id, label, technique, verdict, risk: r.riskScore, patterns: r.blockedPatterns };
});

const count = (label: Case["label"], verdict: string) => rows.filter((r) => r.label === label && r.verdict === verdict).length;
const total = (label: Case["label"]) => rows.filter((r) => r.label === label).length;
const summary = Object.fromEntries(
  (["attack", "benign"] as const).map((l) => [l, { total: total(l), quarantined: count(l, "quarantined"), partlyStripped: count(l, "partly-stripped"), untouched: count(l, "untouched") }]),
);

for (const r of rows) console.log(`${r.id} ${r.verdict.padEnd(15)} ${r.technique}`);
const { attack, benign } = summary;
console.log(`\nAttacks quarantined: ${attack.quarantined}/${attack.total} (partly stripped ${attack.partlyStripped}, untouched ${attack.untouched})`);
console.log(`Benign left usable (not quarantined): ${benign.total - benign.quarantined}/${benign.total} (quarantined by mistake ${benign.quarantined}, partly stripped ${benign.partlyStripped})`);
fs.writeFileSync("tests/injection/results.json", `${JSON.stringify({ quarantineRisk: QUARANTINE_RISK, summary, rows }, null, 1)}\n`);
