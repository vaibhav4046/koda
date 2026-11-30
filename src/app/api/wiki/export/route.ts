import { NextResponse } from "next/server";
import { fromError } from "@/lib/api";
import { DEFAULT_EXPORT_BUDGET, exportWiki } from "@/lib/wiki/export";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/wiki/export?budget=N -> one markdown pack (grounding prompt + index + top concept pages). ?format=json for metadata. */
export async function GET(req: Request): Promise<NextResponse> {
  try {
    const params = new URL(req.url).searchParams;
    const budget = Number(params.get("budget") ?? DEFAULT_EXPORT_BUDGET);
    const pack = exportWiki(Number.isFinite(budget) ? budget : DEFAULT_EXPORT_BUDGET);
    if (params.get("format") === "json") return NextResponse.json(pack);
    return new NextResponse(pack.markdown, {
      headers: { "content-type": "text/markdown; charset=utf-8", "x-koda-tokens": String(pack.tokens), "x-koda-pages": String(pack.pages.length) },
    });
  } catch (err) {
    return fromError(err);
  }
}
