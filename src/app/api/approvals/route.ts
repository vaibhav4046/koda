import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, parseBody } from "@/lib/api";
import { decideApproval, listApprovals } from "@/lib/safety/approvals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  return NextResponse.json(listApprovals());
}

const Body = z.object({ id: z.string().min(1).max(40), decision: z.enum(["approve", "deny"]) });

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    const result = decideApproval(body.data.id, body.data.decision);
    return result.ok ? NextResponse.json(result) : jsonError(404, result.message);
  } catch (err) {
    return fromError(err);
  }
}
