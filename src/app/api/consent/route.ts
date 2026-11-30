import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { consentState, forgetFolderTopics, forgetImport, requestSetupRerun, setBrowserVoiceOnly } from "@/lib/consent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/consent -> every consent KODA holds (counts and dates, never imported titles). */
export function GET(): NextResponse {
  try {
    return NextResponse.json(consentState());
  } catch (err) {
    return fromError(err);
  }
}

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("forget-import"), id: z.string().min(1).max(120) }),
  z.object({ action: z.literal("forget-folder") }),
  z.object({ action: z.literal("voice"), browserOnly: z.boolean() }),
  z.object({ action: z.literal("rerun-setup") }),
]);

/** POST a withdrawal or change; returns the new consent state. Forgetting never touches vault notes. */
export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const killed = killedResponse();
  if (killed) return killed;
  try {
    const a = body.data;
    if (a.action === "forget-import") forgetImport(a.id);
    else if (a.action === "forget-folder") forgetFolderTopics();
    else if (a.action === "voice") setBrowserVoiceOnly(a.browserOnly);
    else requestSetupRerun();
    return NextResponse.json(consentState());
  } catch (err) {
    if (err instanceof Error && err.message.includes("not on record")) return jsonError(404, err.message);
    return fromError(err);
  }
}
