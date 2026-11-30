import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, killedResponse, parseBody } from "@/lib/api";
import { createNotebook, listNotebooks, SLUG_RE } from "@/lib/notebooks";
import { appendAudit } from "@/lib/safety/audit";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Slug = z.string().regex(SLUG_RE).max(80);

const Body = z.object({
  title: z.string().trim().min(1).max(80),
  emoji: z.string().max(8).optional(),
  slugs: z.array(Slug).max(200).optional(),
  watchTopic: z.string().trim().max(80).optional(),
});

export function GET(): NextResponse {
  seedVault();
  return NextResponse.json({ notebooks: listNotebooks() });
}

export async function POST(req: Request): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    const nb = createNotebook(body.data);
    appendAudit({ actor: "operator", action: "notebook_create", target: nb.id, decision: "ALLOW", reason: `created "${nb.title}"`, input: body.data });
    return NextResponse.json(nb, { status: 201 });
  } catch (err) {
    return fromError(err);
  }
}
