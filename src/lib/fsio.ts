/** Project-root file IO: paths, atomic JSON, JSONL append. KODA_ROOT redirects the root (tests). */
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";

/** Per-call sandbox (evals): an isolated root and simulated outages, without touching global env. */
export interface Sandbox { root: string; llmDisabled?: boolean }
const sandbox = new AsyncLocalStorage<Sandbox>();
export const withSandbox = <T>(box: Sandbox, fn: () => Promise<T>): Promise<T> => sandbox.run(box, fn);
export const currentSandbox = (): Sandbox | undefined => sandbox.getStore();

// Serverless hosts (Vercel) ship a read-only bundle: copy the bundled vault into /tmp once so writes work.
const HOSTED_ROOT = "/tmp/koda";
let hostedReady = false;
function hostedRoot(): string {
  if (!hostedReady) {
    const vault = path.join(process.cwd(), "vault");
    if (!fs.existsSync(path.join(HOSTED_ROOT, "vault")) && fs.existsSync(vault)) {
      fs.cpSync(vault, path.join(HOSTED_ROOT, "vault"), { recursive: true });
    }
    fs.mkdirSync(HOSTED_ROOT, { recursive: true });
    hostedReady = true;
  }
  return HOSTED_ROOT;
}

export function root(): string {
  return sandbox.getStore()?.root ?? process.env.KODA_ROOT ?? (process.env.VERCEL ? hostedRoot() : process.cwd());
}

export function p(...parts: string[]): string {
  return path.join(root(), ...parts);
}

export const paths = {
  papers: () => p("vault", "papers"),
  deadlines: () => p("vault", "deadlines.md"),
  brief: () => p("vault", "reading-brief.md"),
  harness: () => p("vault", ".koda-harness.json"),
  profile: () => p(".koda", "profile.json"),
  schedules: () => p(".koda", "schedules.json"),
  approvals: () => p(".koda", "approvals.json"),
  audit: () => p("traces", "audit.jsonl"),
  events: () => p("traces", "events.jsonl"),
  runs: () => p("traces", "runs"),
  kill: () => p(".KODA_KILL"),
};

export function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}

export function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

/** Write to a temp file then rename, so readers never see a half-written file. */
export function writeJson(file: string, value: unknown): void {
  writeText(file, JSON.stringify(value, null, 2));
}

export function writeText(file: string, text: string): void {
  ensureDir(path.dirname(file));
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, text, "utf8");
  fs.renameSync(tmp, file);
}

export function readText(file: string): string | null {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

export function appendJsonl(file: string, value: unknown): void {
  ensureDir(path.dirname(file));
  fs.appendFileSync(file, `${JSON.stringify(value)}\n`, "utf8");
}

export function readJsonl<T>(file: string): T[] {
  const text = readText(file);
  if (!text) return [];
  const out: T[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line) as T);
    } catch {
      // a torn trailing line from a concurrent writer; skip it
    }
  }
  return out;
}

/** Load .env for CLI scripts (Next loads it itself). */
export function loadEnv(): void {
  const file = p(".env");
  if (fs.existsSync(file)) process.loadEnvFile(file);
}

export function envInt(name: string, fallback: number): number {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export const approxTokens = (text: string): number => Math.ceil(text.length / 4);
