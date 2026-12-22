/**
 * POST /api/chat/stream {question, slugs?} -> text/event-stream for voice calls:
 *   data: {"type":"delta","text":"..."}   raw LLM tokens (citations included; the client strips them before speaking)
 *   data: {"type":"done","answer":ChatAnswer}   grounded + citation-verified on the FINAL full text
 * Same sanitize/funnel/prompt as /api/chat (voice mode); falls back to the non-streaming router, then extractive.
 */
import { z } from "zod";
import { parseBody } from "@/lib/api";
import { streamAnswer, type AnswerEvent } from "@/lib/answerStream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ question: z.string().trim().min(1).max(2000), slugs: z.array(z.string().max(80)).max(50).optional() });

type Event = Exclude<AnswerEvent, { type: "retrieved" }> | { type: "error"; error: string };

export async function POST(req: Request): Promise<Response> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const { question, slugs } = body.data;
  const enc = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      const send = (e: Event) => ctrl.enqueue(enc.encode(`data: ${JSON.stringify(e)}\n\n`));
      try {
        for await (const e of streamAnswer(question, { mode: "voice", slugs, signal: req.signal })) {
          if (e.type !== "retrieved") send(e);
        }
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
