import { z } from "zod";
import { jsonError, killedResponse, parseBody } from "@/lib/api";
import { runStudyPack } from "@/lib/studypack/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const Body = z.object({ link: z.string().trim().min(3).max(2_000), transcript: z.string().max(200_000).default("") });

/** POST /api/studypack -> text/event-stream of `step` events, then one `done` (PackResult) or `error` event. */
export async function POST(req: Request): Promise<Response> {
  const killed = killedResponse();
  if (killed) return killed;
  const parsed = await parseBody(req, Body);
  if ("error" in parsed) return parsed.error;
  const { link, transcript } = parsed.data;
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => controller.enqueue(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      try {
        const result = await runStudyPack(link, transcript, (s) => send("step", s));
        send("done", result);
      } catch (err) {
        send("error", { error: err instanceof Error ? err.message : "study pack failed" });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform" } });
}

export function GET(): Response {
  return jsonError(405, "POST { link, transcript? }");
}
