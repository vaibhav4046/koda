import { NextResponse } from "next/server";
import { loadMastery, summarize } from "@/lib/mastery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  return NextResponse.json(summarize(loadMastery(), new Date()));
}
