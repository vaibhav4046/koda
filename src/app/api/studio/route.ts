import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, parseBody } from "@/lib/api";
import { generateStudio } from "@/lib/studio";
import { generateGuide, generateStudy } from "@/lib/study";
import { comparePapers, timeline } from "@/lib/compare";
import type { StudioResult } from "@/lib/types";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  kind: z.enum(["report", "brief", "podcast", "flashcards", "quiz", "guide", "compare", "timeline"]),
  slugs: z.array(z.string().max(80)).max(50).optional(),
  mode: z.enum(["brief", "deep", "critique", "debate"]).optional(),
});

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    seedVault();
    const { kind, slugs, mode } = body.data;
    return NextResponse.json(await dispatch(kind, slugs, req.signal, mode));
  } catch (err) {
    return fromError(err);
  }
}

type Body = z.infer<typeof Body>;

function dispatch(kind: Body["kind"], slugs: string[] | undefined, signal: AbortSignal, mode: Body["mode"]): Promise<StudioResult> {
  if (kind === "flashcards" || kind === "quiz") return generateStudy(kind, slugs, signal);
  if (kind === "guide") return generateGuide(slugs, signal);
  if (kind === "compare") return comparePapers(slugs, signal);
  if (kind === "timeline") return timeline(slugs, signal);
  return generateStudio(kind, slugs, signal, mode);
}
