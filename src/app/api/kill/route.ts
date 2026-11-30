import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody } from "@/lib/api";
import { appendAudit } from "@/lib/safety/audit";
import { engage, isKilled, reset } from "@/lib/safety/killswitch";
import { systemTracer } from "@/lib/trace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Reason = z.string().trim().min(1).max(200).optional();
/** Engage stays one click. Resuming is deliberate: it must carry confirm:"RESUME" and is always audited. */
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("engage"), reason: Reason }),
  z.object({ action: z.literal("reset"), confirm: z.literal("RESUME"), reason: Reason }),
]);

const HEADER_MAX = 200;
const header = (req: Request, name: string): string => (req.headers.get(name) ?? "unknown").slice(0, HEADER_MAX);

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const claimed = req.headers.get("x-koda-actor");
  const userAgent = header(req, "user-agent");
  const actor = claimed && /^[a-zA-Z0-9:@._-]{1,80}$/.test(claimed) ? claimed : `operator:${userAgent.slice(0, 60)}`;
  if (body.data.action === "engage") {
    const reason = body.data.reason ?? "operator pressed kill";
    engage(reason, actor);
    systemTracer().emit("system", "kill", `${actor}: kill switch engaged: ${reason}`);
  } else {
    const origin = header(req, "origin");
    reset(actor);
    appendAudit({ actor, action: "kill_resume", target: "kill-switch", decision: "ALLOW", reason: `resumed from origin ${origin}`, input: { origin, userAgent } });
    systemTracer().emit("system", "decision", `${actor}: kill switch reset`);
  }
  return NextResponse.json({ killed: isKilled() });
}
