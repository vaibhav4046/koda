/** Policy-gated ingestion of a single paper or user note into the vault (shared by API, MCP and feedback). */
import type { AgentName, Paper } from "./types";
import { appendAudit } from "./safety/audit";
import { requestApproval } from "./safety/approvals";
import { assertNotKilled } from "./safety/killswitch";
import { evaluateAction } from "./safety/policy";
import { checkIntegrity, sanitizeUntrusted } from "./safety/sanitizer";
import { listNotes, noteExists, slugify, writeNote, type NewNote } from "./vault/obsidian";
import { composeNote, extractiveSections, llmSections, relatedNotes } from "./agents/scribe";
import { noveltyAgainstVault } from "./agents/curator";
import { loadProfile, tasteTopics } from "./context/cognition";

export type IngestResult =
  | { status: "filed"; slug: string; provider: string }
  | { status: "pending_approval"; approvalId: string; slug: string }
  | { status: "blocked"; reason: string };

export function gateWrite(note: NewNote, actor: AgentName | "mcp", riskScore: number): IngestResult | null {
  const decision = evaluateAction({ action: "write_note", actor, target: note.slug, riskScore });
  if (decision.verdict === "BLOCK") {
    appendAudit({ actor, action: "write_note", target: note.slug, decision: "BLOCK", reason: decision.reason, input: note.body });
    return { status: "blocked", reason: decision.reason };
  }
  if (noteExists(note.slug)) {
    const a = requestApproval({ action: "overwrite_note", target: note.slug, reason: "a note with this slug already exists", requestedBy: actor, payload: note });
    return { status: "pending_approval", approvalId: a.id, slug: note.slug };
  }
  return null;
}

/** Summarise and file a paper (from Explore "like", MCP or upload). */
export async function ingestPaper(paper: Paper, actor: AgentName | "mcp", fullText = "", signal?: AbortSignal): Promise<IngestResult> {
  assertNotKilled();
  const clean = sanitizeUntrusted(`${paper.title}\n${paper.abstract}\n${fullText}`, paper.source);
  // Integrity is judged on the body alone (the title line would hide a JSON/CSV shape).
  const integrity = checkIntegrity(`${paper.abstract}\n${fullText}`);
  if (!integrity.ok) {
    const reason = `guardrail: broken input, not filed (${integrity.problems.join("; ")})`;
    appendAudit({ actor, action: "write_note", target: paper.id, decision: "BLOCK", reason, input: integrity.problems });
    return { status: "blocked", reason };
  }
  const notes = listNotes();
  const interests = tasteTopics(loadProfile(), notes, 5).map((t) => t.topic);
  const [title, ...rest] = clean.cleanText.split("\n");
  const safe: Paper = { ...paper, title: title.trim() || paper.title, abstract: rest.join(" ").slice(0, 3000) };
  const draft = composeNote(safe, extractiveSections(safe, interests), [], 1, "extractive");
  const blocked = gateWrite(draft, actor, clean.riskScore);
  if (blocked) return blocked;
  const llm = await llmSections(safe, rest.join("\n"), interests, signal ?? AbortSignal.timeout(30_000));
  const note = composeNote(safe, llm?.sections ?? extractiveSections(safe, interests), relatedNotes(safe, notes), noveltyAgainstVault(safe, notes).novelty, llm?.llm.provider ?? "extractive");
  writeNote(note);
  appendAudit({ actor, action: "write_note", target: note.slug, decision: "ALLOW", reason: `ingested from ${paper.source}`, input: note.body });
  return { status: "filed", slug: note.slug, provider: llm?.llm.provider ?? "extractive" };
}

/** A user-authored note is stored verbatim (after sanitizing) with links to related notes. */
export function addUserNote(title: string, text: string, actor: AgentName | "mcp"): IngestResult {
  assertNotKilled();
  const clean = sanitizeUntrusted(text, "user-note");
  const now = new Date().toISOString();
  const pseudo: Paper = { id: `note:${slugify(title)}`, title, abstract: clean.cleanText, authors: ["you"], publishedAt: now, tags: [], upvotes: 0, url: "", source: "upload" };
  const related = relatedNotes(pseudo, listNotes());
  const note: NewNote = {
    slug: slugify(title), title, authors: ["you"], publishedAt: now.slice(0, 10), source: "upload", tags: ["my-notes"], status: "unread",
    validFrom: now.slice(0, 10), validUntil: null, noveltyDelta: 1, filedAt: now, summary: clean.cleanText.slice(0, 200),
    body: `# ${title}\n\n${clean.cleanText}\n\n## Related\n${related.map((r) => `- [[${r}]]`).join("\n")}\n`,
  };
  const blocked = gateWrite(note, actor, clean.riskScore);
  if (blocked) return blocked;
  writeNote(note);
  appendAudit({ actor, action: "add_note", target: note.slug, decision: "ALLOW", reason: "user-authored note", input: text });
  return { status: "filed", slug: note.slug, provider: "verbatim" };
}
