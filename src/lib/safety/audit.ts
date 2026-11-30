/** Append-only, sha256 hash-chained audit log at traces/audit.jsonl. */
import crypto from "node:crypto";
import type { AuditEntry, PolicyVerdict } from "../types";
import { appendJsonl, paths, readJsonl } from "../fsio";

const GENESIS = "0".repeat(64);
const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export interface AuditInput {
  actor: string;
  action: string;
  target: string;
  decision: PolicyVerdict | "INFO" | "ABSTAIN";
  reason: string;
  input: unknown;
}

const hashOf = (e: Omit<AuditEntry, "entryHash">): string => sha256(e.prevHash + JSON.stringify(e));

export function readAudit(file = paths.audit()): AuditEntry[] {
  return readJsonl<AuditEntry>(file);
}

export function appendAudit(input: AuditInput, file = paths.audit()): AuditEntry {
  const entries = readAudit(file);
  const prevHash = entries.at(-1)?.entryHash ?? GENESIS;
  const base: Omit<AuditEntry, "entryHash"> = {
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
    actor: input.actor,
    action: input.action,
    target: input.target,
    decision: input.decision,
    reason: input.reason,
    inputSha256: sha256(typeof input.input === "string" ? input.input : JSON.stringify(input.input ?? null)),
    prevHash,
  };
  const entry: AuditEntry = { ...base, entryHash: hashOf(base) };
  appendJsonl(file, entry);
  return entry;
}

export interface ChainVerdict { valid: boolean; count: number; brokenAt?: number }

export function verifyAuditChain(file = paths.audit()): ChainVerdict {
  const entries = readAudit(file);
  let prev = GENESIS;
  for (let i = 0; i < entries.length; i++) {
    const { entryHash, ...rest } = entries[i];
    if (rest.prevHash !== prev || hashOf(rest) !== entryHash) return { valid: false, count: entries.length, brokenAt: i };
    prev = entryHash;
  }
  return { valid: true, count: entries.length };
}
