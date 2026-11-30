/** `npm run mcp`: KODA as a stdio MCP server (Claude Desktop, Cursor, etc.). */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadEnv } from "../src/lib/fsio";
import { TOOLS, ToolError, callTool } from "./core";

loadEnv();
const server = new McpServer({ name: "koda", version: "0.1.0" });

for (const tool of TOOLS) {
  server.tool(tool.name, tool.description, tool.shape, async (args) => {
    try {
      return await callTool(tool.name, args);
    } catch (err) {
      const code = err instanceof ToolError ? err.code : -32603;
      return { content: [{ type: "text" as const, text: `error ${code}: ${(err as Error).message}` }], isError: true };
    }
  });
}

await server.connect(new StdioServerTransport());
