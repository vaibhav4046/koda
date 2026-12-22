/**
 * POST /api/agui (AG-UI RunAgentInput) -> text/event-stream of AG-UI events. Point any AG-UI client here.
 * Event mapping and the approval interrupt flow: src/lib/agui/run.ts.
 */
import { EventEncoder } from "@ag-ui/encoder";
import { RunAgentInputSchema } from "@ag-ui/core/schemas";
import type { RunAgentInput } from "@ag-ui/core";
import { jsonError } from "@/lib/api";
import { aguiRun } from "@/lib/agui/run";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ID = 200;

export async function POST(req: Request): Promise<Response> {
  // The schema is zod v4 (from @ag-ui/core), so parseBody (zod v3) does not apply.
  const body = RunAgentInputSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return jsonError(400, body.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "));
  const input = body.data as RunAgentInput;
  if (input.threadId.length > MAX_ID || input.runId.length > MAX_ID) return jsonError(400, "threadId or runId is too long");
  const encoder = new EventEncoder();
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      try {
        for await (const event of aguiRun(input, req.signal)) ctrl.enqueue(enc.encode(encoder.encodeSSE(event)));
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
