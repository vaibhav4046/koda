import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { AnswerRejectedError, fileAnswer } from "@/lib/wiki/answers";
import { newWikiRun } from "@/lib/wiki/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Citation = z.object({ id: z.string().max(120), slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,89}$/), title: z.string().max(300) });
const Body = z.object({
  question: z.string().trim().min(2).max(2000),
  answer: z.object({
    answer: z.string().min(1).max(8000),
    citations: z.array(Citation).max(30),
    faithfulness: z.number().min(0).max(1).optional(),
    provider: z.string().max(20).optional(),
  }),
});

export async function POST(req: Request): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    return NextResponse.json({ slug: fileAnswer(body.data.question, body.data.answer, newWikiRun("operator", false)) });
  } catch (err) {
    if (err instanceof AnswerRejectedError) return jsonError(422, err.message);
    return fromError(err);
  }
}
