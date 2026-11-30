import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { getNotebook, SLUG_RE, updateNotebook } from "@/lib/notebooks";
import { requestApproval } from "@/lib/safety/approvals";
import { appendAudit } from "@/lib/safety/audit";
import { evaluateAction } from "@/lib/safety/policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ id: string }>;
}

const Slug = z.string().regex(SLUG_RE).max(80);

const Patch = z.object({
  title: z.string().trim().min(1).max(80).optional(),
  emoji: z.string().max(8).optional(),
  watchTopic: z.string().trim().max(80).nullable().optional(),
  addSlugs: z.array(Slug).max(200).optional(),
  removeSlugs: z.array(Slug).max(200).optional(),
});

export async function GET(_req: Request, { params }: Params): Promise<NextResponse> {
  const nb = getNotebook((await params).id);
  return nb ? NextResponse.json(nb) : jsonError(404, "notebook not found");
}

export async function PATCH(req: Request, { params }: Params): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  const { id } = await params;
  const body = await parseBody(req, Patch);
  if ("error" in body) return body.error;
  try {
    const nb = updateNotebook(id, body.data);
    if (!nb) return jsonError(404, "notebook not found");
    appendAudit({ actor: "operator", action: "notebook_update", target: id, decision: "ALLOW", reason: `updated "${nb.title}"`, input: body.data });
    return NextResponse.json(nb);
  } catch (err) {
    return fromError(err);
  }
}

/** Deleting is destructive, so policy holds it for a human; approving removes the notebook, never its notes. */
export async function DELETE(_req: Request, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const nb = getNotebook(id);
  if (!nb) return jsonError(404, "notebook not found");
  if (nb.builtIn) return jsonError(400, `"${nb.title}" is built in and cannot be deleted`);
  const verdict = evaluateAction({ action: "delete_notebook", actor: "operator", target: id });
  if (verdict.verdict === "BLOCK") return jsonError(503, verdict.reason);
  const approval = requestApproval({ action: "delete_notebook", target: id, reason: `delete notebook "${nb.title}" (notes stay in the vault)`, requestedBy: "operator" });
  return NextResponse.json({ verdict: verdict.verdict, approval }, { status: 202 });
}
