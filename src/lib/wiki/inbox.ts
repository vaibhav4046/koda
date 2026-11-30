/**
 * Inbox pattern: vault/inbox/ is a drop folder for rough notes. Each run the librarian proposes tags, a destination and
 * [[links]] for every new item and files an approval request ("inbox_file"). Approving files it; denying leaves it in place.
 */
import fs from "node:fs";
import path from "node:path";
import type { Paper } from "../types";
import { p } from "../fsio";
import { relatedNotes } from "../agents/scribe";
import { listApprovals, requestApproval } from "../safety/approvals";
import { evaluateAction } from "../safety/policy";
import { sanitizeUntrusted } from "../safety/sanitizer";
import { listNotes, noteExists, slugify, type NewNote } from "../vault/obsidian";
import { extractConcepts } from "./concepts";

export const inboxDir = (): string => p("vault", "inbox");
const ACCEPTED = /\.(md|txt)$/i;
const MAX_CHARS = 20_000;

export interface InboxProposal { file: string; slug: string; tags: string[]; links: string[]; approvalId: string }

function uniqueSlug(base: string): string {
  let slug = base || "inbox-note";
  for (let i = 2; noteExists(slug); i++) slug = `${base}-${i}`;
  return slug;
}

/** Builds the note the inbox item would become: sanitized text, proposed tags (concepts) and related [[links]]. */
export function proposeNote(file: string, raw: string): NewNote {
  const clean = sanitizeUntrusted(raw.slice(0, MAX_CHARS), "inbox").cleanText.trim();
  const heading = /^#\s+(.+)$/m.exec(clean)?.[1]?.trim();
  const title = heading ?? path.basename(file).replace(ACCEPTED, "").replace(/[-_]+/g, " ");
  const summary = clean.replace(/^#.*$/gm, "").replace(/\s+/g, " ").trim().slice(0, 200);
  const tags = extractConcepts({ title, tags: [], summary: clean.slice(0, 2000) }).map((c) => c.slug);
  const now = new Date().toISOString();
  const pseudo: Paper = { id: `inbox:${file}`, title, abstract: clean.slice(0, 2000), authors: ["you"], publishedAt: now, tags, upvotes: 0, url: "", source: "upload" };
  const links = relatedNotes(pseudo, listNotes());
  const body = `${heading ? "" : `# ${title}\n\n`}${clean}\n\n## Related\n${links.length ? links.map((l) => `- [[${l}]]`).join("\n") : "- (none yet)"}\n`;
  return {
    slug: uniqueSlug(slugify(title)), title, authors: ["you"], publishedAt: now.slice(0, 10), source: "upload", tags: ["inbox", ...tags], status: "unread",
    validFrom: now.slice(0, 10), validUntil: null, noveltyDelta: 1, filedAt: now, summary, body,
  };
}

/** One approval request per new inbox item; items already awaiting a decision are skipped. Never moves anything itself. */
export function triageInbox(actor = "librarian"): { proposals: InboxProposal[]; quarantined: string[] } {
  const dir = inboxDir();
  if (!fs.existsSync(dir)) return { proposals: [], quarantined: [] };
  // Pending or denied requests are not re-proposed: denying leaves the item in the inbox, untouched.
  const pending = new Set(listApprovals(true).filter((a) => a.action === "inbox_file" && a.status !== "approved").map((a) => a.target));
  const out: InboxProposal[] = [];
  const quarantined: string[] = [];
  for (const name of fs.readdirSync(dir).filter((f) => ACCEPTED.test(f))) {
    const target = `inbox/${name}`;
    if (pending.has(target)) continue;
    const raw = fs.readFileSync(path.join(dir, name), "utf8");
    const risk = sanitizeUntrusted(raw.slice(0, MAX_CHARS), "inbox").riskScore;
    if (evaluateAction({ action: "add_note", actor, target, riskScore: risk }).verdict === "BLOCK") {
      quarantined.push(target);
      continue;
    }
    const note = proposeNote(name, raw);
    const links = note.body.match(/\[\[([^\]]+)\]\]/g)?.map((l) => l.slice(2, -2)) ?? [];
    const req = requestApproval({
      action: "inbox_file", target, requestedBy: "librarian", payload: note,
      reason: `file as [[${note.slug}]] in papers/; tags: ${note.tags.join(", ")}; links: ${links.map((l) => `[[${l}]]`).join(", ") || "none"}`,
    });
    out.push({ file: target, slug: note.slug, tags: note.tags, links, approvalId: req.id });
  }
  return { proposals: out, quarantined };
}
