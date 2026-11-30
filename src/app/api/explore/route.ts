import { NextResponse } from "next/server";
import { fromError } from "@/lib/api";
import { getExplore } from "@/lib/explore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request): Promise<NextResponse> {
  try {
    return NextResponse.json(await getExplore(req.signal));
  } catch (err) {
    return fromError(err);
  }
}
