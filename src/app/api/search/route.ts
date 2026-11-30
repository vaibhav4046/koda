import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError } from "@/lib/api";
import { runSearch } from "@/lib/search";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Query = z.object({ q: z.string().trim().min(2).max(120) });

/** GET /api/search?q= — live fan-out across papers, blogs, articles and the local vault (4 s budget). */
export async function GET(req: Request): Promise<NextResponse> {
  const parsed = Query.safeParse({ q: new URL(req.url).searchParams.get("q") ?? "" });
  if (!parsed.success) return jsonError(400, "q must be 2-120 characters");
  try {
    return NextResponse.json(await runSearch(parsed.data.q, { signal: req.signal }));
  } catch (err) {
    return fromError(err);
  }
}
