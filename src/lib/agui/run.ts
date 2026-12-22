/**
 * AG-UI adapter: one RunAgentInput -> a typed event stream over Koda's existing pipelines.
 *   question            -> search_vault tool call, streamed text, citations as state
 *   "run a sweep on X"  -> the watch run: one step per sub-agent, its trace as tool calls and activity
 *   "delete note X" / "review approvals" -> RUN_FINISHED with interrupts; a second run carries `resume`
 * Commands are matched against the whole latest user message only, never against retrieved or model text.
 * Delete, review, sweep and resume need `canWrite` (a valid KODA_MCP_TOKEN, see the route). Without it a run is read-only.
 */
import crypto from "node:crypto";
import path from "node:path";
import { EventType, type AGUIEvent, type Interrupt, type Message, type RunAgentInput } from "@ag-ui/core";
import { streamAnswer } from "../answerStream";
import { p, paths, readJson, readJsonl, writeJson } from "../fsio";
import { decideApproval, listApprovals, requestApproval } from "../safety/approvals";
import { evaluateAction } from "../safety/policy";
import type { PendingApproval, TraceEvent } from "../types";
import { getNote } from "../vault/obsidian";
import { seedVault } from "../vault/seed";
import { startRun } from "../watch/daemon";

const MAX_QUESTION = 2000;
const MAX_THREADS = 200;
const TRACE_POLL_MS = 250;
const DELETE_RE = /^(?:please\s+)?delete\s+(?:the\s+)?note\s+["'`]?([a-z0-9][a-z0-9-]{0,79})["'`]?[.!]?$/i;
const REVIEW_RE = /^(?:please\s+)?(?:review|show)\s+(?:the\s+)?(?:pending\s+)?approvals[.!]?$/i;
const SWEEP_RE = /^(?:please\s+)?run\s+(?:a\s+)?sweep(?:\s+on\s+([^.!\n]{1,80}))?[.!]?$/i;

class AguiError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}

type Events = AsyncGenerator<AGUIEvent>;

export async function* aguiRun(input: RunAgentInput, signal: AbortSignal, canWrite = false): Events {
  const { threadId, runId } = input;
  yield { type: EventType.RUN_STARTED, threadId, runId };
  try {
    seedVault();
    if (input.resume?.length) {
      assertCanWrite(canWrite);
      yield* resume(input);
      return;
    }
    const open = openInterrupts(threadId);
    if (open.length) throw new AguiError("PENDING_INTERRUPTS", `${open.length} approval(s) are waiting on this thread; send "resume" for each first`);
    const text = lastUserText(input.messages);
    const del = DELETE_RE.exec(text);
    const sweep = SWEEP_RE.exec(text);
    const review = REVIEW_RE.test(text);
    if (del || review || sweep) assertCanWrite(canWrite);
    if (del) yield* deleteNote(input, del[1].toLowerCase());
    else if (review) yield* reviewApprovals(input);
    else if (sweep) yield* watchRun(input, sweep[1]?.trim(), signal);
    else yield* answer(input, text, signal);
  } catch (err) {
    if (signal.aborted) return;
    const code = err instanceof AguiError ? err.code : err instanceof Error && err.name === "KillSwitchError" ? "KILLED_BY_OPERATOR" : undefined;
    yield { type: EventType.RUN_ERROR, message: err instanceof Error ? err.message : "internal error", ...(code ? { code } : {}) };
  }
}

function assertCanWrite(canWrite: boolean): void {
  if (!canWrite) throw new AguiError("UNAUTHORIZED", "read-only: delete, review, sweep and resume need Authorization: Bearer <KODA_MCP_TOKEN>");
}

function lastUserText(messages: Message[]): string {
  const last = messages.at(-1);
  if (last?.role !== "user") throw new AguiError("INVALID_INPUT", "the last message must be from the user");
  const text = (typeof last.content === "string" ? last.content : last.content.map((c) => (c.type === "text" ? c.text : "")).join(" ")).trim();
  if (!text || text.length > MAX_QUESTION) throw new AguiError("INVALID_INPUT", `the question must be 1 to ${MAX_QUESTION} characters`);
  return text;
}

const finished = ({ threadId, runId }: RunAgentInput): AGUIEvent => ({ type: EventType.RUN_FINISHED, threadId, runId, outcome: { type: "success" } });

const snapshot = (input: RunAgentInput, patch: Record<string, unknown>): AGUIEvent => ({
  type: EventType.STATE_SNAPSHOT,
  snapshot: { ...(typeof input.state === "object" && input.state ? input.state : {}), ...patch },
});

async function* say(text: string): Events {
  const messageId = crypto.randomUUID();
  yield { type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" };
  yield { type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: text };
  yield { type: EventType.TEXT_MESSAGE_END, messageId };
}

async function* toolCall(toolCallId: string, toolCallName: string, args: unknown, parentMessageId?: string): Events {
  yield { type: EventType.TOOL_CALL_START, toolCallId, toolCallName, ...(parentMessageId ? { parentMessageId } : {}) };
  yield { type: EventType.TOOL_CALL_ARGS, toolCallId, delta: JSON.stringify(args) };
  yield { type: EventType.TOOL_CALL_END, toolCallId };
}

const toolResult = (toolCallId: string, content: unknown): AGUIEvent => ({
  type: EventType.TOOL_CALL_RESULT, messageId: crypto.randomUUID(), toolCallId, content: JSON.stringify(content), role: "tool",
});

/* ---------- questions ---------- */

async function* answer(input: RunAgentInput, question: string, signal: AbortSignal): Events {
  const callId = `call_${crypto.randomUUID()}`;
  let step = "retrieve";
  let messageId: string | undefined;
  yield { type: EventType.STEP_STARTED, stepName: step };
  yield* toolCall(callId, "search_vault", { question });
  async function* retrieved(chunkIds: string[]): Events {
    yield toolResult(callId, { chunkIds });
    yield { type: EventType.STEP_FINISHED, stepName: step };
    step = "generate";
    yield { type: EventType.STEP_STARTED, stepName: step };
  }
  for await (const e of streamAnswer(question, { mode: "text", signal })) {
    if (e.type === "retrieved") yield* retrieved(e.chunkIds);
    else if (e.type === "delta") {
      if (!e.text) continue;
      if (!messageId) {
        messageId = crypto.randomUUID();
        yield { type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" };
      }
      yield { type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: e.text };
    } else {
      if (step === "retrieve") yield* retrieved([]); // blocked or no evidence: nothing was packed
      if (messageId) yield { type: EventType.TEXT_MESSAGE_END, messageId };
      else yield* say(e.answer.answer);
      yield { type: EventType.STEP_FINISHED, stepName: step };
      const a = e.answer;
      // `answer` is the verified text; the streamed deltas are the raw model tokens.
      yield snapshot(input, { answer: a.answer, citations: a.citations, unsupported: a.unsupported, faithfulness: a.faithfulness, provider: a.provider, blocked: a.blocked ?? null });
      yield finished(input);
    }
  }
}

/* ---------- approvals as interrupts ---------- */

type Threads = [threadId: string, approvalIds: string[]][];
const threadsFile = () => p(".koda", "agui-threads.json");
const threadApprovals = (threadId: string): string[] => readJson<Threads>(threadsFile(), []).find(([t]) => t === threadId)?.[1] ?? [];

function rememberInterrupts(threadId: string, ids: string[]): void {
  const rest = readJson<Threads>(threadsFile(), []).filter(([t]) => t !== threadId);
  writeJson(threadsFile(), [...rest, [threadId, [...new Set([...threadApprovals(threadId), ...ids])]]].slice(-MAX_THREADS));
}

/** An interrupt stays open while its approval is pending, so a decision made in the web panel also closes it. */
function openInterrupts(threadId: string): string[] {
  const mine = new Set(threadApprovals(threadId));
  return listApprovals().filter((a) => mine.has(a.id)).map((a) => a.id);
}

const callIdFor = (approvalId: string) => `call_${approvalId}`;

async function* deleteNote(input: RunAgentInput, slug: string): Events {
  if (!getNote(slug)) {
    yield* say(`There is no note called ${slug}.`);
    yield finished(input);
    return;
  }
  const gate = evaluateAction({ action: "delete_note", actor: "agui", target: slug });
  if (gate.verdict === "BLOCK") throw new AguiError("BLOCKED", gate.reason);
  const approval =
    listApprovals().find((a) => a.action === "delete_note" && a.target === slug) ??
    requestApproval({ action: "delete_note", target: slug, reason: "delete requested over AG-UI", requestedBy: "agui" });
  yield* interrupt(input, [approval]);
}

async function* reviewApprovals(input: RunAgentInput): Events {
  const pending = listApprovals();
  if (pending.length) yield* interrupt(input, pending);
  else {
    yield* say("Nothing is waiting for approval.");
    yield finished(input);
  }
}

async function* interrupt(input: RunAgentInput, approvals: PendingApproval[]): Events {
  const messageId = crypto.randomUUID();
  const calls = approvals.map((a) => ({ a, id: callIdFor(a.id), args: { target: a.target, reason: a.reason, requestedBy: a.requestedBy } }));
  for (const c of calls) yield* toolCall(c.id, c.a.action, c.args, messageId);
  rememberInterrupts(input.threadId, approvals.map((a) => a.id));
  yield snapshot(input, { pendingApprovals: approvals });
  yield {
    type: EventType.MESSAGES_SNAPSHOT,
    messages: [
      ...input.messages,
      { id: messageId, role: "assistant", toolCalls: calls.map((c) => ({ id: c.id, type: "function" as const, function: { name: c.a.action, arguments: JSON.stringify(c.args) } })) },
    ],
  };
  const interrupts: Interrupt[] = calls.map((c) => ({
    id: c.a.id,
    reason: "tool_call",
    toolCallId: c.id,
    message: `Approve ${c.a.action} on ${c.a.target}? ${c.a.reason}`,
    responseSchema: { type: "object", properties: { approved: { type: "boolean" } }, required: ["approved"] },
  }));
  yield { type: EventType.RUN_FINISHED, threadId: input.threadId, runId: input.runId, outcome: { type: "interrupt", interrupts } };
}

/**
 * Validates every entry before anything runs, then applies the decisions with no await in between, so two concurrent
 * resumes cannot both execute. Replaying the same decision is a no-op.
 * ponytail: atomic inside one Node process only; several server instances would need a lock or a database.
 */
function applyResume(input: RunAgentInput): { id: string; status: string; message: string }[] {
  const entries = input.resume ?? [];
  const mine = new Set(threadApprovals(input.threadId));
  const approvals = new Map(listApprovals(true).map((a) => [a.id, a]));
  const answered = new Set(entries.map((e) => e.interruptId));
  if (answered.size !== entries.length) throw new AguiError("INVALID_RESUME", "an interrupt is answered twice in one resume");
  const missing = openInterrupts(input.threadId).filter((id) => !answered.has(id));
  if (missing.length) throw new AguiError("INCOMPLETE_RESUME", `resume must answer every open interrupt; missing ${missing.join(", ")}`);

  const plan = entries.map((e) => {
    const item = mine.has(e.interruptId) ? approvals.get(e.interruptId) : undefined;
    if (!item) throw new AguiError("UNKNOWN_INTERRUPT", `this thread has no interrupt ${e.interruptId}`);
    const approved = e.status === "cancelled" ? false : (e.payload as { approved?: unknown } | undefined)?.approved;
    if (typeof approved !== "boolean") throw new AguiError("INVALID_RESUME", "payload.approved must be true or false");
    const status = approved ? "approved" : "denied";
    if (item.status !== "pending" && item.status !== status) throw new AguiError("ALREADY_DECIDED", `${item.id} was already ${item.status}`);
    return { item, approved, status };
  });

  return plan.map(({ item, approved, status }) => {
    if (item.status !== "pending") return { id: item.id, status, message: `${item.target} was already ${status}; nothing was run again` };
    return { id: item.id, status, message: decideApproval(item.id, approved ? "approve" : "deny", "agui").message };
  });
}

async function* resume(input: RunAgentInput): Events {
  const results = applyResume(input);
  for (const r of results) yield toolResult(callIdFor(r.id), { status: r.status, message: r.message });
  yield* say(results.map((r) => r.message).join("\n"));
  yield snapshot(input, { pendingApprovals: [] });
  yield finished(input);
}

/* ---------- the watch run ---------- */

async function* watchRun(input: RunAgentInput, topic: string | undefined, signal: AbortSignal): Events {
  const gate = evaluateAction({ action: "run_agent", actor: "agui", target: topic ?? "auto" });
  if (gate.verdict !== "ALLOW") throw new AguiError("BLOCKED", gate.reason);
  const run = startRun({ trigger: "manual", topic });
  const file = path.join(paths.runs(), `${run.runId}.jsonl`);
  let seen = 0;
  let step: string | undefined;
  let openCall: string | undefined;
  for (;;) {
    const summary = await Promise.race([run.done, new Promise<null>((r) => setTimeout(r, TRACE_POLL_MS, null))]);
    if (signal.aborted) return; // the run itself carries on in the background
    const events = readJsonl<TraceEvent>(file);
    for (const e of events.slice(seen)) {
      if (e.agent !== "system" && e.agent !== step) {
        if (step) yield { type: EventType.STEP_FINISHED, stepName: step };
        step = e.agent;
        yield { type: EventType.STEP_STARTED, stepName: step };
      }
      const callId = `${run.runId}_${e.seq}`;
      if (e.kind === "tool_call") {
        openCall = callId;
        yield* toolCall(callId, `${e.agent}_tool`, { task: e.message });
      } else if (e.kind === "tool_result") {
        if (!openCall) yield* toolCall(callId, `${e.agent}_tool`, {});
        yield toolResult(openCall ?? callId, { message: e.message });
        openCall = undefined;
      } else {
        yield { type: EventType.ACTIVITY_SNAPSHOT, messageId: callId, activityType: "koda.trace", content: { agent: e.agent, kind: e.kind, message: e.message } };
      }
    }
    seen = events.length;
    if (!summary) continue;
    if (step) yield { type: EventType.STEP_FINISHED, stepName: step };
    if (summary.status !== "completed") throw new AguiError(`RUN_${summary.status.toUpperCase()}`, `watch run ${summary.status}`);
    const { runId, status, filed, skipped, blocked, screened } = summary;
    yield snapshot(input, { lastRun: { runId, status, filed, skipped, blocked, screened } });
    yield* say(`Sweep done: filed ${filed.length}, skipped ${skipped}, blocked ${blocked}.`);
    yield finished(input);
    return;
  }
}
