import { NextResponse } from "next/server";
import { z } from "zod";
import { killedResponse, parseBody } from "@/lib/api";
import { startRun } from "@/lib/watch/daemon";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ topic: z.string().trim().min(1).max(80).optional() });

export async function POST(req: Request): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const { runId, joined } = startRun({ trigger: "manual", topic: body.data.topic });
  return NextResponse.json({ runId, joined }, { status: 202 });
}
