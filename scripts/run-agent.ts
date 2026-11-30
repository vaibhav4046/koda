/**
 * CLI: `npm run agent:run [-- --topic "rag"]` runs once; `--daemon` ticks the scheduler every 30s.
 * `--receipt` also copies the run trace to traces/autonomous-run.jsonl (the committed proof of an unattended run).
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnv, paths, readJsonl } from "../src/lib/fsio";
import { listSchedules, tick } from "../src/lib/watch/scheduler";
import { runAgent } from "../src/lib/watch/daemon";
import type { TraceEvent } from "../src/lib/types";

loadEnv();
const args = process.argv.slice(2);
const topicIdx = args.indexOf("--topic");
const topic = topicIdx >= 0 ? args[topicIdx + 1] : undefined;
const TICK_MS = 30_000;

async function once(): Promise<void> {
  const summary = await runAgent({ trigger: "cli", topic });
  const events = readJsonl<TraceEvent>(paths.events()).filter((e) => e.runId === summary.runId);
  for (const e of events) process.stdout.write(`${e.ts.slice(11, 19)} ${e.agent.padEnd(8)} ${e.kind.padEnd(11)} ${e.message}\n`);
  process.stdout.write(`\n${JSON.stringify(summary, null, 2)}\n`);
  if (args.includes("--receipt")) {
    fs.copyFileSync(path.join(paths.runs(), `${summary.runId}.jsonl`), path.join(paths.runs(), "..", "autonomous-run.jsonl"));
  }
  process.exitCode = summary.status === "completed" ? 0 : 1;
}

async function daemon(): Promise<void> {
  process.stdout.write(`KODA daemon: ${listSchedules().length} schedule(s); ticking every ${TICK_MS / 1000}s. Ctrl+C or \`npm run agent:kill\` to stop.\n`);
  for (;;) {
    const ran = await tick();
    if (ran.length) process.stdout.write(`ran ${ran.join(", ")}\n`);
    await new Promise((r) => setTimeout(r, TICK_MS));
  }
}

void (args.includes("--daemon") ? daemon() : once());
