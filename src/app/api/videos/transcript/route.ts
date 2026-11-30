/**
 * POST /api/videos/transcript { title, url, channel?, transcript } -> { status, slug, notebookId }.
 * The transcript is text the user pasted from YouTube's own transcript panel or a Whisper transcript of a
 * recording they own. It becomes a study-document note (sanitized, policy-gated, audited) plus a notebook so
 * the Studio tools (mind map, flashcards, quiz, audio brief, chat) work on it.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { createNotebook } from "@/lib/notebooks";
import { fileTranscript, videoIdOf } from "@/lib/transcriptNote";
import { watchUrl } from "@/lib/watch/feeds/youtube";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  title: z.string().trim().min(1).max(300),
  url: z.string().trim().max(500),
  channel: z.string().trim().max(120).optional(),
  transcript: z.string().min(40).max(400_000),
});

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const killed = killedResponse();
  if (killed) return killed;
  const id = videoIdOf(body.data.url);
  if (!id) return jsonError(400, "url must be a youtube.com/watch?v= or youtu.be link");
  try {
    const result = fileTranscript({ ...body.data, url: watchUrl(id) });
    if (result.status !== "filed") return NextResponse.json(result, { status: result.status === "blocked" ? 422 : 202 });
    const nb = createNotebook({ title: body.data.title.slice(0, 80), emoji: "🎬", slugs: [result.slug] });
    return NextResponse.json({ ...result, notebookId: nb.id });
  } catch (err) {
    return fromError(err);
  }
}
