import { NextResponse } from "next/server";
import { fromError, killedResponse } from "@/lib/api";
import { generateDailyAudio, loadDailyAudio } from "@/lib/dailyAudio";
import { appendAudit } from "@/lib/safety/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET -> today's brief script (or null). POST -> regenerate it now from Daily Curiosity. */
export function GET(): NextResponse {
  return NextResponse.json({ audio: loadDailyAudio() });
}

export async function POST(req: Request): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  try {
    const audio = await generateDailyAudio(req.signal);
    appendAudit({ actor: "operator", action: "daily_audio", target: "daily-audio.json", decision: "ALLOW", reason: audio ? `${audio.slugs.length} papers` : "no papers yet", input: audio?.slugs ?? [] });
    return NextResponse.json({ audio });
  } catch (err) {
    return fromError(err);
  }
}
