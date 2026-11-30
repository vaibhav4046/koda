import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody } from "@/lib/api";
import { engage, isKilled, reset } from "@/lib/safety/killswitch";
import { systemTracer } from "@/lib/trace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ action: z.enum(["engage", "reset"]), reason: z.string().trim().min(1).max(200).optional() });

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  if (body.data.action === "engage") {
    const reason = body.data.reason ?? "operator pressed kill";
    engage(reason, "operator");
    systemTracer().emit("operator", "kill", `Kill switch engaged: ${reason}`);
  } else {
    reset("operator");
    systemTracer().emit("operator", "decision", "Kill switch reset");
  }
  return NextResponse.json({ killed: isKilled() });
}
