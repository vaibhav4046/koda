import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { wikiPage } from "@/lib/wiki/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  const { slug } = await params;
  if (!/^[a-zA-Z0-9][a-zA-Z0-9-]{0,90}$/.test(slug)) return jsonError(400, "invalid slug");
  const page = wikiPage(slug);
  return page ? NextResponse.json(page) : jsonError(404, `no wiki page ${slug}`);
}
