/**
 * GET /api/vault/[slug]/figures: figures from arXiv's HTML rendering of the note's paper.
 * Papers not yet in the vault (Explore modal) pass ?arxiv=<id>. Always 200 with [] when no figures exist.
 */
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { ARXIV_ID, getArxivFigures } from "@/lib/figures";
import { getNote } from "@/lib/vault/obsidian";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  const { slug } = await params;
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug)) return jsonError(400, "invalid slug");
  const fromQuery = new URL(req.url).searchParams.get("arxiv") ?? undefined;
  const arxivId = getNote(slug)?.arxivId ?? fromQuery;
  if (!arxivId || !ARXIV_ID.test(arxivId)) return NextResponse.json([]);
  const figures = await getArxivFigures(arxivId);
  return NextResponse.json(figures, { headers: { "Cache-Control": "private, max-age=86400" } });
}
