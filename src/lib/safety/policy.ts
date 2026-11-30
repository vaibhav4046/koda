/** Action policy: every agent/MCP write is evaluated here before it happens. */
import type { PolicyVerdict } from "../types";
import { envInt } from "../fsio";
import { isKilled, killState } from "./killswitch";

export type ActionName =
  | "read" | "fetch" | "ingest_paper" | "write_note" | "add_note" | "record_feedback" | "update_brief"
  | "run_agent" | "llm_call" | "delete_note" | "overwrite_note" | "wipe_vault"
  | "send_email" | "post_external" | "spend_money";

export interface ActionRequest {
  action: ActionName | string;
  actor: string;
  target: string;
  riskScore?: number;
  runIngests?: number;
  llmCalls?: number;
  tokens?: number;
}

export interface PolicyDecision { verdict: PolicyVerdict; reason: string }

const READ_ONLY = new Set(["read", "fetch"]);
const NEEDS_APPROVAL = new Set(["delete_note", "overwrite_note", "wipe_vault"]);
const NEVER = new Set(["send_email", "post_external", "spend_money"]);
export const QUARANTINE_RISK = 0.6;

export const limits = () => ({
  maxIngests: envInt("KODA_MAX_INGESTS_PER_RUN", 5),
  maxLlmCalls: envInt("KODA_MAX_LLM_CALLS_PER_RUN", 24),
});

export function evaluateAction(req: ActionRequest): PolicyDecision {
  if (NEVER.has(req.action)) {
    return { verdict: "BLOCK", reason: `${req.action} is outside KODA's mandate (no external side effects)` };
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
  const { maxIngests, maxLlmCalls } = limits();
  if (req.runIngests !== undefined && req.runIngests >= maxIngests) {
    return { verdict: "BLOCK", reason: `ingest cap reached (${maxIngests} per run)` };
  }
  if (req.llmCalls !== undefined && req.llmCalls >= maxLlmCalls) {
    return { verdict: "BLOCK", reason: `LLM call cap reached (${maxLlmCalls} per run)` };
  }
  return { verdict: "ALLOW", reason: "within policy" };
}
