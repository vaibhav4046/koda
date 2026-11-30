import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError } from "@/lib/api";
import { NotCitableError, fetchCitation } from "@/lib/citation";
import { getNote } from "@/lib/vault/obsidian";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const slugSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,80}$/, "invalid slug");

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  const parsed = slugSchema.safeParse((await params).slug);
  if (!parsed.success) return jsonError(400, "invalid slug");
  const note = getNote(parsed.data);
  if (!note) return jsonError(404, `no note ${parsed.data}`);
  try {
    return NextResponse.json(await fetchCitation(note));
  } catch (err: unknown) {
    if (err instanceof NotCitableError) return jsonError(422, err.message);
    return jsonError(502, err instanceof Error ? err.message : "citation lookup failed");
  }
}
