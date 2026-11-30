import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/kill/route";
import { readAudit } from "@/lib/safety/audit";
import { isKilled } from "@/lib/safety/killswitch";
import { useTempRoot } from "./helpers";

const post = (body: unknown): Request =>
  new Request("http://localhost/api/kill", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost:3000", "user-agent": "vitest" },
    body: JSON.stringify(body),
  });

describe("POST /api/kill", () => {
  useTempRoot();

  it("engages with one click (no confirm)", async () => {
    const res = await POST(post({ action: "engage" }));
    expect(res.status).toBe(200);
    expect(isKilled()).toBe(true);
  });

  it("rejects a reset without confirm:RESUME and stays killed", async () => {
    await POST(post({ action: "engage" }));
    expect((await POST(post({ action: "reset" }))).status).toBe(400);
    expect((await POST(post({ action: "reset", confirm: "yes" }))).status).toBe(400);
    expect(isKilled()).toBe(true);
  });

  it("resets with confirm:RESUME and audits origin + user-agent", async () => {
    await POST(post({ action: "engage" }));
    const res = await POST(post({ action: "reset", confirm: "RESUME" }));
    expect(res.status).toBe(200);
    expect(isKilled()).toBe(false);
    const entry = readAudit().find((e) => e.action === "kill_resume");
    expect(entry?.reason).toContain("http://localhost:3000");
  });
});
