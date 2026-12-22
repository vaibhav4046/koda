/** Streaming Q&A shared by /api/chat/stream (voice) and /api/agui: tokens as they arrive, then the verified answer. */
import { finishAnswer, llmOptionsFor, prepareAnswer, type AnswerOptions } from "./answer";
import { complete } from "./llm";
import { canStream, streamGroq } from "./llmStream";
import type { ChatAnswer, LlmProvider } from "./types";
import { seedVault } from "./vault/seed";

export type AnswerEvent =
  | { type: "retrieved"; chunkIds: string[] }
  | { type: "delta"; text: string }
  | { type: "done"; answer: ChatAnswer };

/** Citation verification runs on the FINAL full text; falls back to the non-streaming router, then extractive. */
export async function* streamAnswer(question: string, opts: AnswerOptions & { mode: "text" | "voice" }): AsyncGenerator<AnswerEvent> {
  seedVault();
  const prep = prepareAnswer(question, opts);
  if (!("messages" in prep)) {
    yield { type: "done", answer: prep };
    return;
  }
  yield { type: "retrieved", chunkIds: prep.pack.map((c) => c.id) };
  const llmOpts = llmOptionsFor(opts.mode, opts.signal);
  let text = "";
  let provider: LlmProvider = "sandbox";
  if (canStream()) {
    try {
      for await (const delta of streamGroq(prep.messages, llmOpts)) {
        text += delta;
        yield { type: "delta", text: delta };
      }
      provider = "groq";
    } catch (err) {
      if (opts.signal?.aborted) throw err;
    }
  }
  if (!text.trim()) {
    const llm = await complete(prep.messages, llmOpts);
    text = llm?.text ?? "";
    provider = llm?.provider ?? "sandbox";
    if (text) yield { type: "delta", text };
  }
  const answer = finishAnswer(prep, text.trim() || null, provider);
  if (!text.trim()) yield { type: "delta", text: answer.answer };
  yield { type: "done", answer };
}
