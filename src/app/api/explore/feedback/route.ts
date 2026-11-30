import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, killedResponse, parseBody } from "@/lib/api";
import { getExplore, recordFeedback } from "@/lib/explore";
import { addToDaily } from "@/lib/notebooks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PaperSchema = z.object({
  id: z.string().min(1).max(200),
  title: z.string().min(1).max(500),
  abstract: z.string().max(20_000),
  authors: z.array(z.string().max(200)).max(200),
  publishedAt: z.string().max(40),
  tags: z.array(z.string().max(80)).max(30),
  upvotes: z.number().nonnegative(),
  url: z.string().max(500),
  source: z.enum(["huggingface", "openalex", "arxiv", "snapshot", "upload"]),
  thumbnailUrl: z.string().max(500).optional(),
  doi: z.string().max(200).optional(),
  arxivId: z.string().max(40).optional(),
});

const Body = z.object({
  paper: PaperSchema,
  action: z.enum(["like", "dislike", "open", "skip"]),
  position: z.number().int().min(0).max(500).optional(),
});

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const { paper, action, position } = body.data;
  if (action === "like") {
    const killed = killedResponse();
    if (killed) return killed;
  }
  try {
    const result = await recordFeedback(paper, action, position);
    // A liked paper is filed into the vault; it also lands in Daily Curiosity.
    if (action === "like" && result.filed) addToDaily([result.filed]);
    return NextResponse.json({ ...result, explore: await getExplore(req.signal) });
  } catch (err) {
    return fromError(err);
  }
}
