import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, parseBody } from "@/lib/api";
import { generateStudio } from "@/lib/studio";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  kind: z.enum(["report", "brief", "podcast"]),
  slugs: z.array(z.string().max(80)).max(50).optional(),
});

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    seedVault();
    return NextResponse.json(await generateStudio(body.data.kind, body.data.slugs, req.signal));
  } catch (err) {
    return fromError(err);
  }
}
