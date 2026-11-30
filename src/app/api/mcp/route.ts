/** Minimal MCP Streamable-HTTP endpoint: JSON-RPC 2.0 over POST (single or batch), JSON responses only. */
import crypto from "node:crypto";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { actorFor, tokenOk } from "../../../../mcp/actor";
import { TOOLS, ToolError, callTool } from "../../../../mcp/core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KILLED = -32003;
const PROTOCOL = "2025-06-18";
const SESSION_HEADER = "mcp-session-id";
const MAX_SESSIONS = 500;

const Rpc = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.string(), z.number()]).optional(),
  method: z.string(),
  params: z.record(z.unknown()).optional(),
});
type RpcRequest = z.infer<typeof Rpc>;
type RpcResponse = { jsonrpc: "2.0"; id: string | number | null; result?: unknown; error?: { code: number; message: string } };

/** Mcp-Session-Id → actor, from clientInfo.name at initialize. ponytail: in-memory, oldest evicted past MAX_SESSIONS, lost on restart (clients then fall back to ?client=). */
const sessions = new Map<string, string>();
function remember(id: string, actor: string): void {
  sessions.set(id, actor);
  if (sessions.size > MAX_SESSIONS) sessions.delete(sessions.keys().next().value as string);
}

const ok = (id: RpcRequest["id"], result: unknown): RpcResponse => ({ jsonrpc: "2.0", id: id ?? null, result });
const fail = (id: RpcRequest["id"] | null, code: number, message: string): RpcResponse => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

async function handle(req: RpcRequest, actor: string, readOnly: boolean): Promise<RpcResponse | null> {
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
        tools: TOOLS.filter((t) => !readOnly || !t.write).map((t) => ({ name: t.name, description: t.description, inputSchema: zodToJsonSchema(z.object(t.shape), { $refStrategy: "none" }) })),
      });
    case "tools/call": {
      const name = typeof req.params?.name === "string" ? req.params.name : "";
      const tool = TOOLS.find((t) => t.name === name);
      if (readOnly && tool?.write) return fail(req.id, -32001, "read-only session: set KODA_MCP_TOKEN to enable writes over HTTP (stdio keeps full access)");
      try {
        return ok(req.id, await callTool(name, req.params?.arguments ?? {}, actor));
      } catch (err) {
        if (err instanceof ToolError) return fail(req.id, err.code, err.message);
        return fail(req.id, -32603, err instanceof Error ? err.message : "internal error");
      }
    }
    default:
      return fail(req.id, -32601, `method not found: ${req.method}`);
  }
}

const unauthorized = () =>
  NextResponse.json(fail(null, -32001, "unauthorized: send Authorization: Bearer <KODA_MCP_TOKEN>"), { status: 401, headers: { "www-authenticate": "Bearer" } });

/** clientInfo.name from an initialize message, if this payload has one. */
function clientNameOf(items: unknown[]): unknown {
  const init = items.find((i): i is RpcRequest => Rpc.safeParse(i).success && (i as RpcRequest).method === "initialize");
  const info = init?.params?.clientInfo;
  return info && typeof info === "object" ? (info as { name?: unknown }).name : undefined;
}

export async function POST(request: Request): Promise<Response> {
  if (!tokenOk(request.headers.get("authorization"))) return unauthorized();
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(fail(null, -32700, "parse error"), { status: 400 });
  }
  const batch = Array.isArray(raw);
  const items = (batch ? raw : [raw]) as unknown[];

  const hint = new URL(request.url).searchParams.get("client");
  const initName = clientNameOf(items);
  let sessionId = request.headers.get(SESSION_HEADER);
  let actor = (sessionId && sessions.get(sessionId)) || actorFor(initName ?? hint);
  if (initName !== undefined) {
    sessionId = crypto.randomUUID();
    actor = actorFor(initName ?? hint);
    remember(sessionId, actor);
  }

  const readOnly = !process.env.KODA_MCP_TOKEN;
  const responses: RpcResponse[] = [];
  for (const item of items) {
    const parsed = Rpc.safeParse(item);
    const res = parsed.success ? await handle(parsed.data, actor, readOnly) : fail(null, -32600, "invalid request");
    if (res) responses.push(res);
  }
  const headers = initName !== undefined && sessionId ? { [SESSION_HEADER]: sessionId } : undefined;
  if (!responses.length) return new Response(null, { status: 202, headers });
  const status = responses.some((r) => r.error?.code === KILLED) ? 503 : 200;
  return NextResponse.json(batch ? responses : responses[0], { status, headers });
}

/** GET ?info=1 feeds the Connect panel (no secrets: the token itself is never returned). Plain GET stays 405 (no SSE stream). */
export function GET(request: Request): NextResponse {
  const url = new URL(request.url);
  const readOnly = !process.env.KODA_MCP_TOKEN;
  const tools = TOOLS.filter((t) => !readOnly || !t.write).map((t) => ({ name: t.name, write: t.write }));
  if (url.searchParams.get("info") !== "1") {
    return NextResponse.json({ name: "koda", transport: "streamable-http (POST JSON-RPC 2.0)", tools: tools.map((t) => t.name) }, { status: 405, headers: { allow: "POST" } });
  }
  const repoPath = process.cwd();
  return NextResponse.json({
    httpUrl: `${url.origin}/api/mcp`,
    repoPath,
    stdioCommand: { command: process.execPath, args: [path.join(repoPath, "node_modules", "tsx", "dist", "cli.mjs"), path.join(repoPath, "mcp", "stdio.ts")] },
    tokenRequired: Boolean(process.env.KODA_MCP_TOKEN),
    readOnly,
    tools,
  });
}
