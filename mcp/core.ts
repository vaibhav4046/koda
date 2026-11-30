/** KODA's MCP tools, shared by the stdio server (mcp/stdio.ts) and the HTTP JSON-RPC route (/api/mcp). */
import { z } from "zod";
import { loadProfile, confusionRadar, tasteTopics } from "../src/lib/context/cognition";
import { runFunnel } from "../src/lib/context/funnel";
import { loadHarness } from "../src/lib/context/harness";
import { lastFeed, recordFeedback } from "../src/lib/explore";
import { paths, readText } from "../src/lib/fsio";
import { addUserNote, ingestPaper } from "../src/lib/ingest";
import { postAssignmentText } from "../src/lib/assignments/detect";
import { listAssignments } from "../src/lib/assignments/store";
import { appendAudit } from "../src/lib/safety/audit";
import { requestApproval } from "../src/lib/safety/approvals";
import { KillSwitchError, assertNotKilled } from "../src/lib/safety/killswitch";
import { evaluateAction } from "../src/lib/safety/policy";
import { systemTracer } from "../src/lib/trace";
import type { Paper } from "../src/lib/types";
import { listDeadlines } from "../src/lib/vault/deadlines";
import { listNotes, noteExists } from "../src/lib/vault/obsidian";
import { fetchPaperMarkdown } from "../src/lib/watch/sources";
import { startRun } from "../src/lib/watch/daemon";
import { fileAnswer } from "../src/lib/wiki/answers";
import { wikiCorpus } from "../src/lib/wiki/corpus";
import { DEFAULT_EXPORT_BUDGET, MAX_EXPORT_BUDGET, exportWiki } from "../src/lib/wiki/export";
import { computeLint } from "../src/lib/wiki/lint";
import { newWikiRun, readLog, wikiPage, wikiPaths } from "../src/lib/wiki/store";

export interface ToolDef { name: string; description: string; write: boolean; shape: z.ZodRawShape; run: (args: Record<string, unknown>) => Promise<unknown> }
export type ToolOutput = { content: { type: "text"; text: string }[]; isError?: boolean };

export class ToolError extends Error {
  constructor(readonly code: number, message: string) {
    super(message);
  }
}

const str = (v: unknown) => String(v ?? "");

export const TOOLS: ToolDef[] = [
  { name: "koda_query_context", description: "Retrieve a budgeted, cited context pack from the user's Obsidian vault for a question.", write: false,
    shape: { question: z.string().min(2).max(500), slugs: z.array(z.string()).optional() },
    run: async (a) => {
      const { pack, telemetry } = runFunnel(str(a.question), wikiCorpus(str(a.question), listNotes()), { slugs: a.slugs as string[] | undefined });
      return { chunks: pack.map((c) => ({ id: c.id, title: c.title, text: c.text })), telemetry };
    } },
  { name: "koda_get_reading_brief", description: "Read the current reading brief (markdown).", write: false, shape: {},
    run: async () => ({ markdown: readText(paths.brief()) ?? "" }) },
  { name: "koda_list_deadlines", description: "List upcoming study deadlines with linked notes.", write: false, shape: {}, run: async () => ({ deadlines: listDeadlines() }) },
  { name: "koda_get_profile", description: "Read the user's taste topics, feedback counts and confusion radar.", write: false, shape: {},
    run: async () => {
      const p = loadProfile();
      return { taste: tasteTopics(p, listNotes()), counts: p.counts, confusion: confusionRadar(p) };
    } },
  { name: "koda_get_harness", description: "Read the personalised retrieval harness (route/keep/guidance rules).", write: false, shape: {}, run: async () => ({ harness: loadHarness() }) },
  { name: "koda_ingest_paper", description: "Summarise an arXiv paper into the vault (policy-gated, audited).", write: true,
    shape: { arxivId: z.string().regex(/^\d{4}\.\d{4,5}(v\d+)?$/) },
    run: async (a) => {
      const id = str(a.arxivId);
      const md = await fetchPaperMarkdown(id);
      if (!md) throw new ToolError(-32602, `could not fetch paper ${id}`);
      const title = /^Title:\s*(.+)$/m.exec(md)?.[1]?.trim() ?? `arXiv ${id}`;
      const paper: Paper = { id: `arxiv:${id}`, arxivId: id, title, abstract: md.slice(0, 2000), authors: [], publishedAt: new Date().toISOString(), tags: [], upvotes: 0, url: `https://arxiv.org/abs/${id}`, source: "arxiv" };
      return ingestPaper(paper, "mcp", md);
    } },
  { name: "koda_add_note", description: "Add a user-authored note to the vault.", write: true,
    shape: { title: z.string().min(2).max(140), text: z.string().min(1).max(20_000) }, run: async (a) => addUserNote(str(a.title), str(a.text), "mcp") },
  { name: "koda_record_feedback", description: "Record like/dislike/open/skip for a paper in the last Explore feed.", write: true,
    shape: { paperId: z.string(), action: z.enum(["like", "dislike", "open", "skip"]), position: z.number().int().min(0).optional() },
    run: async (a) => {
      const paper = lastFeed().find((p) => p.id === a.paperId);
      if (!paper) throw new ToolError(-32602, `paper ${str(a.paperId)} is not in the last Explore feed`);
      return recordFeedback(paper, a.action as "like", a.position as number | undefined, "mcp");
    } },
  { name: "koda_run_watch", description: "Start an autonomous watch run (returns runId; follow it on /api/monitor).", write: true,
    shape: { topic: z.string().max(80).optional() }, run: async (a) => ({ runId: startRun({ trigger: "mcp", topic: a.topic as string | undefined }).runId }) },
  { name: "koda_delete_note", description: "Request deletion of a vault note. Always requires human approval.", write: true,
    shape: { slug: z.string().min(1).max(80) },
    run: async (a) => {
      const slug = str(a.slug);
      if (!noteExists(slug)) throw new ToolError(-32602, `no note ${slug}`);
      const req = requestApproval({ action: "delete_note", target: slug, reason: "delete requested via MCP", requestedBy: "mcp" });
      return { status: "pending_approval", approvalId: req.id };
    } },
  { name: "koda_wiki_index", description: "Read the compiled wiki catalog (index.md) and the last log entries. Read this before koda_wiki_page.", write: false, shape: {},
    run: async () => ({ index: readText(wikiPaths.index()) ?? "", schema: readText(wikiPaths.schema()) ?? "", log: readLog(10) }) },
  { name: "koda_wiki_page", description: "Read one wiki page by slug: a concept page, a filed answer, or a source-summary note.", write: false,
    shape: { slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,80}$/) },
    run: async (a) => {
      const page = wikiPage(str(a.slug));
      if (!page) throw new ToolError(-32602, `no wiki page ${str(a.slug)}`);
      return page;
    } },
  { name: "koda_wiki_export", description: "Export the wiki as one markdown pack (grounding prompt + index + highest-value concept pages) within a token budget.", write: false,
    shape: { budget: z.number().int().min(500).max(MAX_EXPORT_BUDGET).optional() },
    run: async (a) => exportWiki((a.budget as number | undefined) ?? DEFAULT_EXPORT_BUDGET) },
  { name: "koda_wiki_lint", description: "Health-check the wiki (orphans, broken links, tensions, stale claims, missing concept pages). Read-only.", write: false, shape: {},
    run: async () => computeLint() },
  { name: "koda_file_answer", description: "File a good answer back into the wiki as a page with [[source]] links (policy-gated, audited).", write: true,
    shape: {
      question: z.string().min(2).max(500), answer: z.string().min(1).max(8000),
      citations: z.array(z.object({ id: z.string().max(120), slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,89}$/), title: z.string().max(300) })).max(30).default([]),
    },
    run: async (a) => ({ slug: fileAnswer(str(a.question), { answer: str(a.answer), citations: a.citations as { id: string; slug: string; title: string }[], provider: "mcp" }, newWikiRun("mcp", false)) }) },
  { name: "koda_post_assignment", description: "Post an assignment brief (text with title, due date, topic). KODA files it, adds the deadline, sweeps papers on its topic and writes a backward reading plan. Missing due dates are flagged, never guessed.", write: true,
    shape: { text: z.string().min(20).max(20000) },
    run: async (a) => {
      const assignment = postAssignmentText(str(a.text), "mcp");
      if (!assignment) throw new Error("assignment was not posted (already posted, quarantined, or blocked by policy)");
      return { assignment, note: "agent run queued; follow it on /api/monitor" };
    } },
  { name: "koda_list_assignments", description: "List posted assignments with due dates, status and reading plans.", write: false, shape: {}, run: async () => ({ assignments: listAssignments() }) },
];

/** Validates args, enforces kill switch + policy for writes, audits, and never throws for tool-level failures. */
export async function callTool(name: string, args: unknown, actor = "mcp"): Promise<ToolOutput> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) throw new ToolError(-32601, `unknown tool ${name}`);
  const parsed = z.object(tool.shape).safeParse(args ?? {});
  if (!parsed.success) throw new ToolError(-32602, parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  if (tool.write) {
    try {
      assertNotKilled();
    } catch (err) {
      appendAudit({ actor, action: name, target: "mcp", decision: "BLOCK", reason: (err as Error).message, input: parsed.data });
      throw new ToolError(-32003, (err as KillSwitchError).message);
    }
    const action = name === "koda_delete_note" ? "delete_note" : name === "koda_run_watch" ? "run_agent" : name === "koda_file_answer" ? "wiki_write" : name === "koda_post_assignment" ? "post_assignment" : "write_note";
    const decision = evaluateAction({ action, actor, target: name });
    appendAudit({ actor, action: name, target: "mcp", decision: decision.verdict, reason: decision.reason, input: parsed.data });
    if (decision.verdict === "BLOCK") throw new ToolError(-32003, decision.reason);
  } else {
    appendAudit({ actor, action: name, target: "mcp", decision: "INFO", reason: "read tool", input: parsed.data });
  }
  systemTracer().emit("operator", "tool_call", `MCP ${name}`, { write: tool.write });
  try {
    const result = await tool.run(parsed.data);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  } catch (err) {
    if (err instanceof ToolError) throw err;
    if (err instanceof KillSwitchError) throw new ToolError(-32003, err.message);
    return { content: [{ type: "text", text: `error: ${(err as Error).message}` }], isError: true };
  }
}
