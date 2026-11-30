/** Proves the audit chain detects tampering, on a throwaway copy. The real log is never modified. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { paths } from "@/lib/fsio";
import { appendAudit, verifyAuditChain } from "@/lib/safety/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  const original = paths.audit();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "koda-audit-"));
  const copy = path.join(dir, "audit.jsonl");
  try {
    fs.copyFileSync(original, copy);
    const before = verifyAuditChain(copy);
    const lines = fs.readFileSync(copy, "utf8").split("\n").filter(Boolean);
    if (lines.length === 0) return NextResponse.json({ error: "audit log is empty" }, { status: 422 });
    const index = Math.min(1, lines.length - 1);
    const entry = JSON.parse(lines[index]) as { reason?: string };
    entry.reason = `${entry.reason ?? "entry"} (tampered for verification)`;
    lines[index] = JSON.stringify(entry);
    fs.writeFileSync(copy, `${lines.join("\n")}\n`);
    const after = verifyAuditChain(copy);
    appendAudit({ actor: "api", action: "audit_tamper_test", target: "audit.jsonl", decision: after.valid ? "BLOCK" : "ALLOW", reason: `copy tampered at ${index}; chain ${after.valid ? "still valid" : `broken at ${after.brokenAt}`}`, input: { file: "throwaway-copy" } });
    return NextResponse.json({ before, after, tamperedAt: index });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
