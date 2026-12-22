/** Human-approval queue (.koda/approvals.json). Approving executes the held action; denying discards it. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { AgentName, PendingApproval } from "../types";
import { p, paths, readJson, writeJson } from "../fsio";
import { deleteNoteApproved, writeNote, type NewNote } from "../vault/obsidian";
import { deleteNotebook } from "../notebooks";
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
  action: "delete_note" | "overwrite_note" | "wipe_vault" | "delete_notebook" | "inbox_file";
  target: string;
  reason: string;
  requestedBy: AgentName | "mcp" | "agui";
  payload?: NewNote;
}): PendingApproval {
  const item: StoredApproval = { id: `apr_${crypto.randomBytes(4).toString("hex")}`, createdAt: new Date().toISOString(), status: "pending", ...input };
  save([...load(), item]);
  appendAudit({ actor: input.requestedBy, action: input.action, target: input.target, decision: "REQUIRE_APPROVAL", reason: input.reason, input: input.payload ?? input.target });
  return strip(item);
}

/** Approved inbox triage: file the proposed note, then remove the rough original from vault/inbox/. */
function fileInboxItem(target: string, note: NewNote): string {
  const src = p("vault", "inbox", path.basename(target));
  writeNote(note);
  fs.rmSync(src, { force: true });
  return `filed inbox/${path.basename(target)} as [[${note.slug}]]`;
}

function execute(item: StoredApproval): string {
  if (item.action === "delete_notebook") return deleteNotebook(item.target) ? `deleted notebook ${item.target} (its notes stay in the vault)` : `${item.target} was already gone`;
  if (item.action === "delete_note") return deleteNoteApproved(item.target) ? `deleted ${item.target}` : `${item.target} was already gone`;
  if (item.action === "inbox_file" && item.payload) return fileInboxItem(item.target, item.payload);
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
