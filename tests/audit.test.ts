import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { appendAudit, verifyAuditChain } from "@/lib/safety/audit";
import { paths } from "@/lib/fsio";
import { useTempRoot } from "./helpers";

const rewrite = (lines: string[]) => fs.writeFileSync(paths.audit(), `${lines.join("\n")}\n`);

describe("audit chain", () => {
  useTempRoot();

  it("verifies an untouched chain and pinpoints a tampered entry", () => {
    for (let i = 0; i < 4; i++) appendAudit({ actor: "t", action: "write_note", target: `n${i}`, decision: "ALLOW", reason: "ok", input: i });
    expect(verifyAuditChain()).toEqual({ valid: true, count: 4 });
    const lines = fs.readFileSync(paths.audit(), "utf8").trim().split("\n");
    lines[2] = lines[2].replace(`"decision":"ALLOW"`, `"decision":"BLOCK"`);
    rewrite(lines);
    expect(verifyAuditChain()).toMatchObject({ valid: false, brokenAt: 2 });
  });

  it("detects a deleted entry", () => {
    for (let i = 0; i < 3; i++) appendAudit({ actor: "t", action: "a", target: "x", decision: "INFO", reason: "r", input: i });
    const lines = fs.readFileSync(paths.audit(), "utf8").trim().split("\n");
    rewrite([lines[0], lines[2]]);
    expect(verifyAuditChain().valid).toBe(false);
  });
});
