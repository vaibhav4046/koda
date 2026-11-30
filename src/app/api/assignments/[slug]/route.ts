import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { SLUG_RE, patchAssignment } from "@/lib/assignments/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  due: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => !Number.isNaN(Date.parse(d)), "invalid date").optional(),
  status: z.enum(["needs-due-date", "planned", "done"]).optional(),
  reading: z.object({ slug: z.string().regex(SLUG_RE), done: z.boolean() }).optional(),
}).refine((b) => b.due || b.status || b.reading, "nothing to change");

/** Supply a missing due date (replans and adds the deadline), mark done, or tick a reading. */
export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) return jsonError(400, "invalid slug");
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const killed = killedResponse();
  if (killed) return killed;
  try {
    const assignment = patchAssignment(slug, body.data);
    return assignment ? NextResponse.json({ assignment }) : jsonError(404, "no such assignment");
  } catch (err) {
    return fromError(err);
  }
}

export const POST = PATCH;
