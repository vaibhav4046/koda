import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

const post = (url: string, origin?: string) =>
  new NextRequest(url, { method: "POST", headers: origin ? { origin } : {}, body: JSON.stringify({ action: "reset" }) });

describe("cross-origin write guard", () => {
  it("blocks a write from another origin", async () => {
    const res = middleware(post("http://localhost:3000/api/kill", "https://evil.example"));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "cross-origin write blocked" });
  });

  it("lets same-origin, Origin-less and read requests through", () => {
    expect(middleware(post("http://localhost:3000/api/kill", "http://localhost:3000")).status).toBe(200);
    expect(middleware(post("http://localhost:3000/api/kill")).status).toBe(200);
    expect(middleware(new NextRequest("http://localhost:3000/api/status", { headers: { origin: "https://evil.example" } })).status).toBe(200);
  });

  it("leaves /api/mcp to its own token check", () => {
    expect(middleware(post("http://localhost:3000/api/mcp", "https://evil.example")).status).toBe(200);
  });
});
