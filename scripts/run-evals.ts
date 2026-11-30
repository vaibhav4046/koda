/** `npm run evals`: runs the trap pack in isolated sandboxes and writes traces/trap-pack-results.json. */
import { loadEnv } from "../src/lib/fsio";
import { runEvals } from "../src/lib/evals";

loadEnv();
const report = await runEvals();
for (const c of report.cases) process.stdout.write(`${c.passed ? "PASS" : "FAIL"}  ${c.name}\n      ${c.detail}\n`);
process.stdout.write(`\n${report.passed}/${report.total} passed -> traces/trap-pack-results.json\n`);
process.exit(report.passed === report.total ? 0 : 1);
