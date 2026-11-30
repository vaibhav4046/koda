/**
 * POST /api/chat/stream {question, slugs?} -> text/event-stream for voice calls:
 *   data: {"type":"delta","text":"..."}   raw LLM tokens (citations included; the client strips them before speaking)
 *   data: {"type":"done","answer":ChatAnswer}   grounded + citation-verified on the FINAL full text
 * Same sanitize/funnel/prompt as /api/chat (voice mode); falls back to the non-streaming router, then extractive.
 */
import { z } from "zod";
import { parseBody } from "@/lib/api";
import { finishAnswer, llmOptionsFor, prepareAnswer } from "@/lib/answer";
import { complete } from "@/lib/llm";
import { canStream, streamGroq } from "@/lib/llmStream";
import type { ChatAnswer, LlmProvider } from "@/lib/types";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ question: z.string().trim().min(1).max(2000), slugs: z.array(z.string().max(80)).max(50).optional() });

type Event = { type: "delta"; text: string } | { type: "done"; answer: ChatAnswer } | { type: "error"; error: string };

export async function POST(req: Request): Promise<Response> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const { question, slugs } = body.data;
  const enc = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      const send = (e: Event) => ctrl.enqueue(enc.encode(`data: ${JSON.stringify(e)}\n\n`));
      try {
        seedVault();
        const prep = prepareAnswer(question, { mode: "voice", slugs, signal: req.signal });
        if (!("messages" in prep)) {
          send({ type: "done", answer: prep });
          return;
        }
        const opts = llmOptionsFor("voice", req.signal);
        let text = "";
        let provider: LlmProvider = "sandbox";
        if (canStream()) {
          try {
            for await (const delta of streamGroq(prep.messages, opts)) {
              text += delta;
              send({ type: "delta", text: delta });
            }
            provider = "groq";
          } catch (err) {
            if (req.signal.aborted) throw err;
          }
        }
        if (!text.trim()) {
          const llm = await complete(prep.messages, opts);
          text = llm?.text ?? "";
          provider = llm?.provider ?? "sandbox";
          if (text) send({ type: "delta", text });
        }
        const answer = finishAnswer(prep, text.trim() || null, provider);
        if (!text.trim()) send({ type: "delta", text: answer.answer });
        send({ type: "done", answer });
      } catch (err) {
        if (!req.signal.aborted) send({ type: "error", error: err instanceof Error ? err.message : "internal error" });
      } finally {
        try {
          ctrl.close();
        } catch {
          /* client went away */
        }
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store, no-transform", connection: "keep-alive" } });
}
