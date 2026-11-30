/** Human-approval queue (.koda/approvals.json). Approving executes the held action; denying discards it. */
import crypto from "node:crypto";
import type { AgentName, PendingApproval } from "../types";
import { paths, readJson, writeJson } from "../fsio";
import { deleteNoteApproved, writeNote, type NewNote } from "../vault/obsidian";
import { appendAudit } from "./audit";
import { assertNotKilled } from "./killswitch";

interface StoredApproval extends PendingApproval { payload?: NewNote }

const load = (): StoredApproval[] => readJson<StoredApproval[]>(paths.approvals(), []);
const save = (list: StoredApproval[]): void => writeJson(paths.approvals(), list);

const strip = ({ payload: _payload, ...rest }: StoredApproval): PendingApproval => rest;

export function listApprovals(all = false): PendingApproval[] {
  return load().filter((a) => all || a.status === "pending").map(strip);
}

export function requestApproval(input: {
  action: "delete_note" | "overwrite_note" | "wipe_vault";
  target: string;
  reason: string;
  requestedBy: AgentName | "mcp";
  payload?: NewNote;
}): PendingApproval {
  const item: StoredApproval = { id: `apr_${crypto.randomBytes(4).toString("hex")}`, createdAt: new Date().toISOString(), status: "pending", ...input };
  save([...load(), item]);
  appendAudit({ actor: input.requestedBy, action: input.action, target: input.target, decision: "REQUIRE_APPROVAL", reason: input.reason, input: input.payload ?? input.target });
  return strip(item);
}

function execute(item: StoredApproval): string {
  if (item.action === "delete_note") return deleteNoteApproved(item.target) ? `deleted ${item.target}` : `${item.target} was already gone`;
  if (item.action === "overwrite_note" && item.payload) {
    writeNote(item.payload, { approvedOverwrite: true });
    return `overwrote ${item.target}`;
  }
  return `no executor for ${item.action}; approval recorded only`;
}

export function decideApproval(id: string, decision: "approve" | "deny", actor = "operator"): { ok: boolean; message: string } {
  const list = load();
  const item = list.find((a) => a.id === id);
  if (!item || item.status !== "pending") return { ok: false, message: `no pending approval ${id}` };
  if (decision === "approve") assertNotKilled();
  const message = decision === "approve" ? execute(item) : "denied; nothing changed";
  save(list.map((a) => (a.id === id ? { ...a, status: decision === "approve" ? "approved" : "denied" } : a)));
  appendAudit({ actor, action: `${item.action}:${decision}`, target: item.target, decision: decision === "approve" ? "ALLOW" : "BLOCK", reason: message, input: id });
  return { ok: true, message };
}
