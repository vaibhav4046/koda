import { NextResponse } from "next/server";
import { fromError, jsonError } from "@/lib/api";
import { getExplore } from "@/lib/explore";
import { SHELVES, getShelf, labelForYou, type Shelf } from "@/lib/watch/shelves";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const isShelf = (s: string): s is Shelf => (SHELVES as readonly string[]).includes(s);

/** GET /api/explore (unchanged for-you feed) | ?shelf=for-you|underrated|new|popular|classic&offset=N (12 per page). */
export async function GET(req: Request): Promise<NextResponse> {
  const params = new URL(req.url).searchParams;
  const shelf = params.get("shelf");
  const offset = Math.min(500, Math.max(0, Number.parseInt(params.get("offset") ?? "0", 10) || 0));
  if (shelf !== null && !isShelf(shelf)) return jsonError(400, `shelf must be one of ${SHELVES.join(", ")}`);
  try {
    if (shelf === null) return NextResponse.json(await getExplore(req.signal));
    if (shelf === "for-you") return NextResponse.json(labelForYou(await getExplore(req.signal), offset));
    return NextResponse.json(await getShelf(shelf, offset, req.signal));
  } catch (err) {
    return fromError(err);
  }
}
