/**
 * POST /api/agui (AG-UI RunAgentInput) -> text/event-stream of AG-UI events. Point any AG-UI client here.
 * Event mapping and the approval interrupt flow: src/lib/agui/run.ts.
 * Read-only unless KODA_MCP_TOKEN is set and sent as `Authorization: Bearer <token>`.
 */
import { EventEncoder } from "@ag-ui/encoder";
import { RunAgentInputSchema } from "@ag-ui/core/schemas";
import type { RunAgentInput } from "@ag-ui/core";
import { jsonError } from "@/lib/api";
import { aguiRun } from "@/lib/agui/run";
import { tokenOk } from "../../../../mcp/actor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ID = 200;
const MAX_BODY = 1_000_000; // characters; a client resends its whole history each run

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function POST(req: Request): Promise<Response> {
  // The schema is zod v4 (from @ag-ui/core), so parseBody (zod v3) does not apply.
  const raw = await req.text();
  if (raw.length > MAX_BODY) return jsonError(413, "body is too large");
  const body = RunAgentInputSchema.safeParse(parseJson(raw));
  if (!body.success) return jsonError(400, body.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "));
  const input = body.data as RunAgentInput;
  if (input.threadId.length > MAX_ID || input.runId.length > MAX_ID) return jsonError(400, "threadId or runId is too long");
  // tokenOk alone passes when no token is configured; writes must fail closed then.
  const canWrite = Boolean(process.env.KODA_MCP_TOKEN) && tokenOk(req.headers.get("authorization"));
  const encoder = new EventEncoder();
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      try {
        for await (const event of aguiRun(input, req.signal, canWrite)) ctrl.enqueue(enc.encode(encoder.encodeSSE(event)));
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
