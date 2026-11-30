/**
 * Per-turn voice latency, measured from the moment the user stopped speaking (or pressed send on the typed path).
 * Pure summary helpers plus a tiny client-side tracker; no transcript text is ever recorded.
 */

export const LATENCY_STAGES = ["sttFinal", "llmFirstToken", "ttsFirstAudio", "audioStart"] as const;
export type LatencyStage = (typeof LATENCY_STAGES)[number];
export type StageMs = Partial<Record<LatencyStage, number>>;
export interface TurnLatency extends StageMs { source: "voice" | "typed"; at: number }
export interface LatencySummary { turns: number; p50: StageMs; p90: StageMs }

export const MAX_TURNS = 20;

/** Nearest-rank percentile; null for an empty list. */
export function percentile(values: readonly number[], p: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))];
}

export function summarize(turns: readonly TurnLatency[]): LatencySummary {
  const last = turns.slice(-MAX_TURNS);
  const p50: StageMs = {};
  const p90: StageMs = {};
  for (const stage of LATENCY_STAGES) {
    const values = last.map((t) => t[stage]).filter((v): v is number => typeof v === "number");
    const a = percentile(values, 50);
    const b = percentile(values, 90);
    if (a !== null) p50[stage] = a;
    if (b !== null) p90[stage] = b;
  }
  return { turns: last.length, p50, p90 };
}

// ---- Client tracker (one turn in flight at a time) ----------------------------------------------

let current: { t0: number; turn: TurnLatency } | null = null;
const recent: TurnLatency[] = [];

const now = (): number => (typeof performance === "undefined" ? Date.now() : performance.now());

/** Starts a turn clock at `endOfSpeechAt` (performance.now() time). */
export function beginTurn(source: TurnLatency["source"], endOfSpeechAt: number = now()): void {
  current = { t0: endOfSpeechAt, turn: { source, at: Date.now() } };
}

/** Begins a typed turn unless a voice turn was just started (the spoken turn owns its clock). */
export function ensureTurn(): void {
  if (!current || now() - current.t0 > 5_000) beginTurn("typed");
}

/** Records the first time a stage is reached in the current turn. */
export function markStage(stage: LatencyStage, at: number = now()): void {
  if (current && current.turn[stage] === undefined) current.turn[stage] = Math.round(at - current.t0);
}

/** Closes the turn, keeps the last 20, and best-effort posts them (numbers only) to traces/voice-latency.json. */
export function finishTurn(): TurnLatency | null {
  if (!current) return null;
  const done = current.turn;
  current = null;
  recent.push(done);
  if (recent.length > MAX_TURNS) recent.shift();
  if (typeof fetch !== "undefined") {
    void fetch("/api/tts/latency", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ turns: recent }) }).catch(() => undefined);
  }
  return done;
}

export const recentTurns = (): readonly TurnLatency[] => recent;
