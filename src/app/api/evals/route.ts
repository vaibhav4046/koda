import { NextResponse } from "next/server";
import { fromError } from "@/lib/api";
import { runEvals } from "@/lib/evals";
import { runGoldenEval } from "@/lib/evals/golden";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(): Promise<NextResponse> {
  try {
    const report = await runEvals();
    // Additive: deterministic sandbox golden-answer summary (full rows in traces/golden-eval.json).
    const golden = (await runGoldenEval()).summary;
    return NextResponse.json({ ...report, golden });
  } catch (err) {
    return fromError(err);
  }
}
