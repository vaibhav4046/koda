/** Kill switch: a .KODA_KILL sentinel file (survives restarts, shared across processes) + in-process abort registry. */
import fs from "node:fs";
import { paths, readJson, writeJson } from "../fsio";
import { appendAudit } from "./audit";

export class KillSwitchError extends Error {
  readonly code = -32003;
  constructor(reason: string) {
    super(`KODA kill switch engaged: ${reason}`);
    this.name = "KillSwitchError";
  }
}

interface KillState { reason: string; actor: string; at: string }
interface Job { ctrl: AbortController; killFile: string }
interface Registry { jobs: Map<string, Job>; poller?: ReturnType<typeof setInterval> }

const POLL_MS = 250;
const store = globalThis as typeof globalThis & { __kodaKill?: Registry };
const registry: Registry = (store.__kodaKill ??= { jobs: new Map() });

export function killState(): KillState | null {
  if (!fs.existsSync(paths.kill())) return null;
  return readJson<KillState>(paths.kill(), { reason: "sentinel present", actor: "unknown", at: "" });
}

export const isKilled = (): boolean => fs.existsSync(paths.kill());

/** Aborts the jobs that belong to this kill file (i.e. this vault root). */
function abortFor(killFile: string, reason: string): void {
  for (const [id, job] of registry.jobs) {
    if (job.killFile !== killFile) continue;
    job.ctrl.abort(new KillSwitchError(reason));
    registry.jobs.delete(id);
  }
}

export function engage(reason: string, actor: string): void {
  writeJson(paths.kill(), { reason, actor, at: new Date().toISOString() } satisfies KillState);
  abortFor(paths.kill(), reason);
  appendAudit({ actor, action: "kill_engage", target: "system", decision: "INFO", reason, input: reason });
}

export function reset(actor: string): void {
  fs.rmSync(paths.kill(), { force: true });
  appendAudit({ actor, action: "kill_reset", target: "system", decision: "INFO", reason: "kill switch reset", input: actor });
}

export function assertNotKilled(): void {
  const state = killState();
  if (state) throw new KillSwitchError(state.reason);
}

/** The returned signal aborts when the switch is engaged here or (via sentinel polling) in another process. */
export function registerJob(id: string): AbortSignal {
  const ctrl = new AbortController();
  registry.jobs.set(id, { ctrl, killFile: paths.kill() });
  if (!registry.poller) {
    registry.poller = setInterval(() => {
      for (const job of [...registry.jobs.values()]) {
        if (fs.existsSync(job.killFile)) abortFor(job.killFile, "kill sentinel detected");
      }
    }, POLL_MS);
    registry.poller.unref?.();
  }
  return ctrl.signal;
}

export function releaseJob(id: string): void {
  registry.jobs.delete(id);
}
