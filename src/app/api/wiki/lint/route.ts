import { NextResponse } from "next/server";
import { fromError, killedResponse } from "@/lib/api";
import { lintWiki } from "@/lib/wiki/lint";
import { newWikiRun } from "@/lib/wiki/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Read-only on pages; it only stores the findings and appends a log entry, so the kill switch still halts it. */
export async function POST(): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  try {
    return NextResponse.json(lintWiki(newWikiRun("operator", false)));
  } catch (err) {
    return fromError(err);
  }
}
