/** POST /api/snap: multipart "image" (PNG/JPEG <= 4 MB) -> explanation + extracted text + vault matches. Image is not stored. */
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { snapAndLearn, validateSnap } from "@/lib/snap";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<NextResponse> {
  const form = await req.formData().catch(() => null);
  const entry = form?.get("image");
  const file = entry instanceof File ? entry : null;
  const invalid = validateSnap(file);
  if (invalid || !file) return jsonError(400, invalid ?? "missing image");
  const key = process.env.GROQ_API_KEY;
  if (!key) return jsonError(503, "Snap & learn needs a free GROQ_API_KEY");
  try {
    return NextResponse.json(await snapAndLearn(await file.arrayBuffer(), file.type, key));
  } catch (err) {
    return jsonError(502, `vision model failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}
