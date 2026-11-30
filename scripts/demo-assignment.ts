/**
 * Sandbox demo of the ASSIGNMENT trigger: `npm run demo:assignment` copies data/sample-assignment.md into
 * vault/assignments/inbox/ (a new file = an assignment posted); the running app's scheduler tick picks it up
 * within 30s. `npm run demo:assignment -- --run` processes it in this process and prints the trace.
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnv, p, paths, readJsonl } from "../src/lib/fsio";
import { assignmentsIdle, checkAssignments } from "../src/lib/assignments/detect";
import { inboxDir } from "../src/lib/assignments/store";
import type { TraceEvent } from "../src/lib/types";

loadEnv();
const stamp = new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);
const dest = path.join(inboxDir(), `sample-assignment-${stamp}.md`);
fs.mkdirSync(inboxDir(), { recursive: true });
fs.copyFileSync(p("data", "sample-assignment.md"), dest);
fs.utimesSync(dest, new Date(), new Date()); // Windows copies keep the source mtime; "posted" is now.
process.stdout.write(`Posted ${path.relative(p(), dest)}\n`);

async function main(): Promise<void> {
  if (!process.argv.includes("--run")) {
    process.stdout.write("The app's scheduler tick (every 30s) will detect it. Add -- --run to process it here.\n");
    return;
  }
  const since = new Date().toISOString();
  const posted = await checkAssignments();
  process.stdout.write(`Detected ${posted.length} new assignment(s): ${posted.map((a) => `${a.title} (due ${a.due ?? "needs due date"})`).join(", ")}\n`);
  await assignmentsIdle();
  const runIds = new Set(readJsonl<TraceEvent>(paths.events()).filter((e) => e.ts >= since && e.kind === "run_start").map((e) => e.runId));
  for (const e of readJsonl<TraceEvent>(paths.events()).filter((x) => runIds.has(x.runId))) {
    process.stdout.write(`${e.ts.slice(11, 19)} ${e.agent.padEnd(9)} ${e.kind.padEnd(11)} ${e.message}\n`);
  }
}

main().catch((err: unknown) => {
  process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
  process.exitCode = 1;
});
