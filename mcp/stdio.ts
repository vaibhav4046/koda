/** `npm run mcp`: KODA as a stdio MCP server (Claude Desktop, Cursor, Codex, Hermes, …). Works from any cwd. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadEnv } from "../src/lib/fsio";
import { actorFor } from "./actor";
import { TOOLS, ToolError, callTool } from "./core";

// Clients like Claude Desktop have no `cwd` setting; vault/traces paths resolve from the repo root.
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
loadEnv();
const server = new McpServer({ name: "koda", version: "0.1.0" });

for (const tool of TOOLS) {
  server.tool(tool.name, tool.description, tool.shape, async (args) => {
    try {
      // One process per client: the actor comes from clientInfo.name sent at initialize.
      return await callTool(tool.name, args, actorFor(server.server.getClientVersion()?.name));
    } catch (err) {
      const code = err instanceof ToolError ? err.code : -32603;
      return { content: [{ type: "text" as const, text: `error ${code}: ${(err as Error).message}` }], isError: true };
    }
  });
}

await server.connect(new StdioServerTransport());
