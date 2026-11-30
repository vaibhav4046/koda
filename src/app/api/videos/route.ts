/**
 * GET  /api/videos -> { videos, health, follows }: today's ranked videos (official channel RSS + optional Data API).
 * POST /api/videos { action:"save", id }      -> files the video through the normal like/feedback path.
 * POST /api/videos { action:"follows", csv }  -> follows channels from the user's Takeout subscriptions.csv.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { recordFeedback } from "@/lib/explore";
import { addToDaily } from "@/lib/notebooks";
import { findVideo, getRankedVideos, parseSubscriptionsCsv, saveFollows } from "@/lib/watch/videos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), id: z.string().regex(/^youtube:[\w-]{6,20}$/) }),
  z.object({ action: z.literal("follows"), csv: z.string().min(1).max(200_000) }),
]);

export async function GET(req: Request): Promise<NextResponse> {
  try {
    return NextResponse.json(await getRankedVideos(req.signal));
  } catch (err) {
    return fromError(err);
  }
}

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const killed = killedResponse();
  if (killed) return killed;
  try {
    if (body.data.action === "follows") {
      const parsed = parseSubscriptionsCsv(body.data.csv);
      if (parsed.length === 0) return jsonError(400, "no channels found in subscriptions.csv");
      return NextResponse.json({ followed: parsed.length, total: saveFollows(parsed).length });
    }
    const video = await findVideo(body.data.id, req.signal);
    if (!video) return jsonError(404, "video is no longer in today's list");
    const { channel: _c, why: _w, score: _s, ...paper } = video;
    const result = await recordFeedback(paper, "like");
    if (result.filed) addToDaily([result.filed]);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof Error && /subscriptions\.csv/.test(err.message)) return jsonError(400, err.message);
    return fromError(err);
  }
}
