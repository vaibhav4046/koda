import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, parseBody } from "@/lib/api";
import { answerQuestion } from "@/lib/answer";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  question: z.string().trim().min(1).max(2000),
  mode: z.enum(["text", "voice"]).optional(),
  slugs: z.array(z.string().max(80)).max(50).optional(),
});

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    seedVault();
    const { question, mode, slugs } = body.data;
    return NextResponse.json(await answerQuestion(question, { mode, slugs, signal: req.signal }));
  } catch (err) {
    return fromError(err);
  }
}
