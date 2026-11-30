/** Seeds the vault and ticks the scheduler every 30s (Node.js runtime only, started once per process). */
import { systemTracer } from "./lib/trace";
import { seedVault } from "./lib/vault/seed";
import { tick } from "./lib/watch/scheduler";

const TICK_MS = 30_000;

export async function startScheduler(): Promise<void> {
  const g = globalThis as typeof globalThis & { __kodaScheduler?: boolean };
  if (g.__kodaScheduler || process.env.KODA_DISABLE_SCHEDULER === "1") return;
  g.__kodaScheduler = true;
  seedVault();
  setInterval(() => {
    tick().catch((err: unknown) => systemTracer().emit("system", "error", `Scheduler tick failed: ${err instanceof Error ? err.message : String(err)}`));
  }, TICK_MS).unref?.();
}
