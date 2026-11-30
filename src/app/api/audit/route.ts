import { NextResponse } from "next/server";
import { readAudit, verifyAuditChain } from "@/lib/safety/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT = 200;

export function GET(): NextResponse {
  return NextResponse.json({ entries: readAudit().slice(-LIMIT), verify: verifyAuditChain() });
}
