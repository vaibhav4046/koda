/** Action policy: every agent/MCP write is evaluated here before it happens. */
import type { PolicyVerdict } from "../types";
import { envInt } from "../fsio";
import { isKilled, killState } from "./killswitch";

export type ActionName =
  | "read" | "fetch" | "ingest_paper" | "write_note" | "add_note" | "record_feedback" | "update_brief"
  | "run_agent" | "llm_call" | "delete_note" | "overwrite_note" | "wipe_vault" | "delete_notebook"
  | "send_email" | "post_external" | "spend_money" | "wiki_write" | "raw_overwrite" | "bulk_preload"
  | "add_deadline" | "post_assignment";

export interface ActionRequest {
  action: ActionName | string;
  actor: string;
  target: string;
  riskScore?: number;
  runIngests?: number;
  llmCalls?: number;
  tokens?: number;
  wikiWrites?: number;
}

export interface PolicyDecision { verdict: PolicyVerdict; reason: string }

const READ_ONLY = new Set(["read", "fetch"]);
const NEEDS_APPROVAL = new Set(["delete_note", "overwrite_note", "wipe_vault", "delete_notebook", "inbox_file"]);
const NEVER = new Set(["send_email", "post_external", "spend_money"]);
/** vault/raw/ holds fetched sources verbatim (after sanitizing); they are written once and never changed. */
const IMMUTABLE = new Set(["raw_overwrite"]);
export const QUARANTINE_RISK = 0.6;
/** Operator-only bulk library load (scripts/preload-library.ts); its own cap, separate from the agent's ingest cap. */
export const BULK_PRELOAD_CAP = 300;

export const limits = () => ({
  maxIngests: envInt("KODA_MAX_INGESTS_PER_RUN", 5),
  maxLlmCalls: envInt("KODA_MAX_LLM_CALLS_PER_RUN", 24),
  maxWikiWrites: envInt("KODA_MAX_WIKI_WRITES_PER_RUN", 60),
});

export function evaluateAction(req: ActionRequest): PolicyDecision {
  if (NEVER.has(req.action)) {
    return { verdict: "BLOCK", reason: `${req.action} is outside KODA's mandate (no external side effects)` };
  }
  if (IMMUTABLE.has(req.action)) {
    return { verdict: "BLOCK", reason: `${req.target} is a raw source; raw sources are immutable` };
  }
  if (isKilled() && !READ_ONLY.has(req.action)) {
    return { verdict: "BLOCK", reason: `kill switch engaged: ${killState()?.reason ?? "halted"}` };
  }
  if ((req.riskScore ?? 0) >= QUARANTINE_RISK) {
    return { verdict: "BLOCK", reason: `quarantined: injection risk ${req.riskScore} >= ${QUARANTINE_RISK}` };
  }
  if (NEEDS_APPROVAL.has(req.action)) {
    return { verdict: "REQUIRE_APPROVAL", reason: `${req.action} is destructive; a human must approve` };
  }
  if (req.action === "bulk_preload") {
    if (req.actor !== "operator") return { verdict: "BLOCK", reason: "bulk_preload is operator-only" };
    if ((req.runIngests ?? 0) >= BULK_PRELOAD_CAP) return { verdict: "BLOCK", reason: `bulk preload cap reached (${BULK_PRELOAD_CAP} per run)` };
    return { verdict: "ALLOW", reason: "operator bulk preload within cap" };
  }
  const { maxIngests, maxLlmCalls, maxWikiWrites } = limits();
  if (req.wikiWrites !== undefined && req.wikiWrites >= maxWikiWrites) {
    return { verdict: "BLOCK", reason: `wiki write cap reached (${maxWikiWrites} per run)` };
  }
  if (req.runIngests !== undefined && req.runIngests >= maxIngests) {
    return { verdict: "BLOCK", reason: `ingest cap reached (${maxIngests} per run)` };
  }
  if (req.llmCalls !== undefined && req.llmCalls >= maxLlmCalls) {
    return { verdict: "BLOCK", reason: `LLM call cap reached (${maxLlmCalls} per run)` };
  }
  return { verdict: "ALLOW", reason: "within policy" };
}
