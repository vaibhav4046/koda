/** Minimal MCP Streamable-HTTP endpoint: JSON-RPC 2.0 over POST (single or batch), JSON responses only. */
import { NextResponse } from "next/server";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { TOOLS, ToolError, callTool } from "../../../../mcp/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KILLED = -32003;
const PROTOCOL = "2025-06-18";

const Rpc = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.string(), z.number()]).optional(),
  method: z.string(),
  params: z.record(z.unknown()).optional(),
});
type RpcRequest = z.infer<typeof Rpc>;
type RpcResponse = { jsonrpc: "2.0"; id: string | number | null; result?: unknown; error?: { code: number; message: string } };

const ok = (id: RpcRequest["id"], result: unknown): RpcResponse => ({ jsonrpc: "2.0", id: id ?? null, result });
const fail = (id: RpcRequest["id"] | null, code: number, message: string): RpcResponse => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

async function handle(req: RpcRequest): Promise<RpcResponse | null> {
  if (req.id === undefined) return null; // notification (e.g. notifications/initialized)
  switch (req.method) {
    case "initialize":
      return ok(req.id, {
        protocolVersion: typeof req.params?.protocolVersion === "string" ? req.params.protocolVersion : PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: "koda", version: "0.1.0" },
      });
    case "ping":
      return ok(req.id, {});
    case "tools/list":
      return ok(req.id, {
        tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: zodToJsonSchema(z.object(t.shape), { $refStrategy: "none" }) })),
      });
    case "tools/call": {
      const name = typeof req.params?.name === "string" ? req.params.name : "";
      try {
        return ok(req.id, await callTool(name, req.params?.arguments ?? {}));
      } catch (err) {
        if (err instanceof ToolError) return fail(req.id, err.code, err.message);
        return fail(req.id, -32603, err instanceof Error ? err.message : "internal error");
      }
    }
    default:
      return fail(req.id, -32601, `method not found: ${req.method}`);
  }
}

export async function POST(request: Request): Promise<Response> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(fail(null, -32700, "parse error"), { status: 400 });
  }
  const batch = Array.isArray(raw);
  const items = (batch ? raw : [raw]) as unknown[];
  const responses: RpcResponse[] = [];
  for (const item of items) {
    const parsed = Rpc.safeParse(item);
    const res = parsed.success ? await handle(parsed.data) : fail(null, -32600, "invalid request");
    if (res) responses.push(res);
  }
  if (!responses.length) return new Response(null, { status: 202 });
  const status = responses.some((r) => r.error?.code === KILLED) ? 503 : 200;
  return NextResponse.json(batch ? responses : responses[0], { status });
}

export function GET(): NextResponse {
  return NextResponse.json({ name: "koda", transport: "streamable-http (POST JSON-RPC 2.0)", tools: TOOLS.map((t) => t.name) }, { status: 405, headers: { allow: "POST" } });
}
