/** Client side of POST /api/chat/stream: SSE deltas -> speakable clauses (with an optional "thinking" acknowledgement). */
import type { ChatAnswer } from "@/lib/types";
import { limitFillers, takeClause, toSpeakable } from "@/lib/voice";
import { markStage } from "@/lib/voiceLatency";
import { ApiError } from "./api";

export interface SpokenClause { text: string; isAck: boolean }

type StreamEvent = { type: "delta"; text: string } | { type: "done"; answer: ChatAnswer } | { type: "error"; error: string };

/** Said only when the first LLM token is later than ACK_AFTER_MS; pre-synthesised once per avatar and cached. */
export const THINKING_ACK = "Mm, let me check your notes…";
export const ACK_AFTER_MS = 600;

/** Parses the SSE body into deltas; resolves `done` with the verified answer. */
export async function* chatEvents(question: string, slugs: string[] | undefined, signal: AbortSignal): AsyncGenerator<StreamEvent> {
  const res = await fetch("/api/chat/stream", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question, slugs }),
    signal,
    cache: "no-store",
  });
  if (!res.ok || !res.body) throw new ApiError(res.status, `chat stream failed (${res.status})`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buf += value;
    const frames = buf.split("\n\n");
    buf = frames.pop() ?? "";
    for (const frame of frames) {
      if (frame.startsWith("data:")) yield JSON.parse(frame.slice(5).trim()) as StreamEvent;
    }
  }
}

const sleep = (ms: number): Promise<"late"> => new Promise((r) => setTimeout(() => r("late"), ms));

/**
 * Turns the event stream into clauses to synthesise: the first one as soon as it has ≥ 6 words, then by sentence.
 * Calls onAnswer with the server-verified answer at the end.
 */
export async function* speakableClauses(events: AsyncGenerator<StreamEvent>, onAnswer: (a: ChatAnswer) => void): AsyncGenerator<SpokenClause> {
  let buffer = "";
  let isFirst = true;
  let fillerUsed = false;
  let pending = events.next();
  const first = await Promise.race([pending, sleep(ACK_AFTER_MS)]);
  if (first === "late") yield { text: THINKING_ACK, isAck: true };

  const emit = (raw: string): SpokenClause | null => {
    const limited = limitFillers(toSpeakable(raw), fillerUsed);
    fillerUsed = limited.used;
    return limited.text ? { text: limited.text, isAck: false } : null;
  };

  for (;;) {
    const { value, done } = await pending;
    if (done) break;
    pending = events.next();
    if (value.type === "error") throw new Error(value.error);
    if (value.type === "done") {
      onAnswer(value.answer);
      continue;
    }
    markStage("llmFirstToken");
    buffer += value.text;
    for (let cut = takeClause(buffer, isFirst); cut; cut = takeClause(buffer, isFirst)) {
      buffer = cut.rest;
      isFirst = false;
      const c = emit(cut.clause);
      if (c) yield c;
    }
  }
  const tail = emit(buffer);
  if (tail) yield tail;
}

export interface ClauseQueueDeps<C> {
  /** Starts synthesis for a clause (called for at most the current and the next clause: ElevenLabs concurrency). */
  synth: (text: string) => Promise<C>;
  /** Plays one clause; `remaining` lists the texts still queued (for autoplay-blocked replay). */
  play: (item: SpokenClause, clip: C, remaining: () => string[]) => Promise<"ok" | "halt">;
  isCurrent: () => boolean;
}

/** Plays clauses in arrival order while the source is still streaming; rethrows a source failure at the end. */
export async function runClauseQueue<C>(source: AsyncIterable<SpokenClause>, deps: ClauseQueueDeps<C>): Promise<void> {
  type Item = SpokenClause & { clip?: Promise<C> };
  const queue: Item[] = [];
  let ended = false;
  let failure: unknown = null;
  const waker: { fn: (() => void) | null } = { fn: null };
  const kick = (it: Item): Promise<C> => (it.clip ??= deps.synth(it.text));
  void (async () => {
    try {
      for await (const c of source) {
        if (!deps.isCurrent()) break;
        queue.push({ ...c });
        if (queue.length === 1) void kick(queue[0]);
        waker.fn?.();
      }
    } catch (e: unknown) {
      failure = e;
    } finally {
      ended = true;
      waker.fn?.();
    }
  })();
  while (deps.isCurrent()) {
    const item = queue.shift();
    if (!item) {
      if (ended) break;
      await new Promise<void>((r) => (waker.fn = r));
      waker.fn = null;
      continue;
    }
    const clip = await kick(item);
    if (queue[0]) void kick(queue[0]); // synthesise the next clause while this one plays
    if (!deps.isCurrent()) return;
    const remaining = () => [item, ...queue].filter((q) => !q.isAck).map((q) => q.text);
    if ((await deps.play(item, clip, remaining)) === "halt") return;
  }
  if (failure && deps.isCurrent()) throw failure;
}
