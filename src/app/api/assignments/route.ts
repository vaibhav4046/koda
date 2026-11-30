import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { postAssignmentText } from "@/lib/assignments/detect";
import { listAssignments } from "@/lib/assignments/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  return NextResponse.json({ assignments: listAssignments() });
}

const Body = z.object({ text: z.string().trim().min(20).max(20_000) });

/** Paste an assignment brief: same path as dropping a file into vault/assignments/inbox/. */
export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const killed = killedResponse();
  if (killed) return killed;
  try {
    const assignment = postAssignmentText(body.data.text, "paste");
    if (!assignment) return jsonError(422, "assignment was not posted (already posted, quarantined, or blocked by policy)");
    return NextResponse.json({ assignment });
  } catch (err) {
    return fromError(err);
  }
}
