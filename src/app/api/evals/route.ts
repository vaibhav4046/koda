import { NextResponse } from "next/server";
import { fromError } from "@/lib/api";
import { runEvals } from "@/lib/evals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(): Promise<NextResponse> {
  try {
    return NextResponse.json(await runEvals());
  } catch (err) {
    return fromError(err);
  }
}
