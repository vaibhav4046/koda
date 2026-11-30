import { describe, expect, it } from "vitest";
import { actorFor, tokenOk } from "../mcp/actor";
import { callTool } from "../mcp/core";
import { readAudit } from "@/lib/safety/audit";
import { useTempRoot } from "./helpers";

describe("MCP actor naming", () => {
  it("slugs clientInfo.name into mcp:<client>", () => {
    expect(actorFor("claude-code")).toBe("mcp:claude-code");
    expect(actorFor("Codex MCP Client")).toBe("mcp:codex-mcp-client");
    expect(actorFor("  Cursor/1.2 ")).toBe("mcp:cursor-1-2");
  });

  it("falls back to plain mcp for missing or junk names", () => {
    expect(actorFor(undefined)).toBe("mcp");
    expect(actorFor(42)).toBe("mcp");
    expect(actorFor("!!!")).toBe("mcp");
  });

  it("caps the slug length", () => {
    expect(actorFor("x".repeat(200)).length).toBe("mcp:".length + 40);
  });
});

describe("MCP bearer token", () => {
  it("allows everything when no token is configured", () => {
    expect(tokenOk(null, undefined)).toBe(true);
  });

  it("requires the exact bearer token when configured", () => {
    expect(tokenOk("Bearer s3cret", "s3cret")).toBe(true);
    expect(tokenOk("bearer s3cret", "s3cret")).toBe(true);
    expect(tokenOk(null, "s3cret")).toBe(false);
    expect(tokenOk("Bearer wrong!", "s3cret")).toBe(false);
    expect(tokenOk("s3cret", "s3cret")).toBe(false);
  });
});

describe("MCP audit actor", () => {
  useTempRoot();

  it("audits a tool call under the client's actor", async () => {
    await callTool("koda_list_deadlines", {}, actorFor("claude-code"));
    const last = readAudit().at(-1);
    expect(last?.actor).toBe("mcp:claude-code");
    expect(last?.action).toBe("koda_list_deadlines");
    expect(last?.decision).toBe("INFO");
  });
});

describe("/api/mcp bearer auth", () => {
  useTempRoot();
  const init = (auth?: string) =>
    new Request("http://localhost:3000/api/mcp?client=test", {
      method: "POST",
      headers: { "content-type": "application/json", ...(auth ? { authorization: auth } : {}) },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { clientInfo: { name: "claude-code" } } }),
    });

  it("returns 401 without the token and 200 + a session id with it", async () => {
    const { POST } = await import("@/app/api/mcp/route");
    process.env.KODA_MCP_TOKEN = "t0ken";
    try {
      expect((await POST(init())).status).toBe(401);
      expect((await POST(init("Bearer nope"))).status).toBe(401);
      const res = await POST(init("Bearer t0ken"));
      expect(res.status).toBe(200);
      expect(res.headers.get("mcp-session-id")).toBeTruthy();
    } finally {
      delete process.env.KODA_MCP_TOKEN;
    }
    expect((await POST(init())).status).toBe(200);
  });
});
