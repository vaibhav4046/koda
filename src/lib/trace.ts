/** Trace events: per-run JSONL plus a shared events.jsonl feed tailed by the live monitor. */
import crypto from "node:crypto";
import path from "node:path";
import type { AgentName, RunSummary, TraceEvent, TraceKind } from "./types";
import { appendJsonl, p, paths, readJson, writeJson } from "./fsio";

export class Tracer {
  private seq = 0;
  constructor(readonly runId: string) {}

  emit(agent: AgentName, kind: TraceKind, message: string, data?: Record<string, unknown>, tokens?: number): TraceEvent {
    const event: TraceEvent = { runId: this.runId, seq: this.seq++, ts: new Date().toISOString(), agent, kind, message };
    if (data) event.data = data;
    if (tokens) event.tokens = tokens;
    appendJsonl(path.join(paths.runs(), `${this.runId}.jsonl`), event);
    appendJsonl(paths.events(), event);
    return event;
  }
}

export const newRunId = (): string => `run_${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}_${crypto.randomBytes(3).toString("hex")}`;

/** One-off events outside a run (operator actions, MCP calls). */
export const systemTracer = (): Tracer => new Tracer("system");

const lastRunFile = () => p("traces", "last-run.json");
export const saveLastRun = (s: RunSummary): void => writeJson(lastRunFile(), s);
export const loadLastRun = (): RunSummary | undefined => readJson<RunSummary | undefined>(lastRunFile(), undefined);
