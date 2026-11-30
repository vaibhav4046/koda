import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, killedResponse, parseBody } from "@/lib/api";
import { addSchedule, listSchedules, parseScheduleText } from "@/lib/watch/scheduler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  return NextResponse.json({ schedules: listSchedules() });
}

const Body = z.object({ text: z.string().trim().min(3).max(300) });

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const parsed = parseScheduleText(body.data.text);
  if ("clarify" in parsed) return NextResponse.json({ clarify: parsed.clarify });
  const killed = killedResponse();
  if (killed) return killed;
  try {
    addSchedule(parsed.schedule);
    return NextResponse.json({ schedule: parsed.schedule });
  } catch (err) {
    return fromError(err);
  }
}
