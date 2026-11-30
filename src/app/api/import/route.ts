import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse } from "@/lib/api";
import { applyImport, parseDrive, parseImport } from "@/lib/importers/apply";
import type { ParsedImport } from "@/lib/importers/topics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;

const Body = z.discriminatedUnion("kind", [
  z.object({ kind: z.enum(["takeout", "bibtex", "ris"]), text: z.string().min(1).max(MAX_BYTES), apply: z.boolean().default(false), topics: z.array(z.string().max(60)).max(40).default([]) }),
  z.object({ kind: z.enum(["drive", "notion"]), folder: z.string().trim().min(1).max(400), apply: z.boolean().default(false), topics: z.array(z.string().max(60)).max(40).default([]) }),
]);

/** Multipart (file + kind [+ apply, topics as comma list]) or JSON; both become the same shape. */
async function readInput(req: Request): Promise<unknown> {
  if (!(req.headers.get("content-type") ?? "").includes("multipart/form-data")) return req.json();
  const form = await req.formData();
  const file = form.get("file");
  const topics = String(form.get("topics") ?? "").split(",").map((t) => t.trim()).filter(Boolean);
  return {
    kind: form.get("kind"),
    text: file instanceof File ? await file.text() : undefined,
    folder: form.get("folder") ?? undefined,
    apply: form.get("apply") === "true",
    topics,
  };
}

/**
 * POST /api/import -> preview { kind, total, kept, topics, ids: count } | with apply:true -> { applied }.
 * Nothing leaves the machine; the uploaded text is parsed in memory and never written to disk.
 */
export async function POST(req: Request): Promise<NextResponse> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 64 * 1024) return jsonError(413, "file is larger than 5 MB");
  let raw: unknown;
  try {
    raw = await readInput(req);
  } catch {
    return jsonError(400, "body must be JSON or multipart form data");
  }
  const body = Body.safeParse(raw);
  if (!body.success) return jsonError(400, body.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "));
  const input = body.data;
  try {
    let parsed: ParsedImport;
    try {
      parsed = "folder" in input ? parseDrive(input.folder, input.kind) : parseImport(input.kind, input.text);
    } catch (err) {
      // Parser and folder errors describe bad input (wrong format, missing folder), not server faults.
      return jsonError(400, err instanceof Error ? err.message : "could not read that file");
    }
    const preview = { kind: parsed.kind, total: parsed.total, kept: parsed.kept, topics: parsed.topics, ids: parsed.ids.length };
    if (!input.apply) return NextResponse.json({ preview });
    const killed = killedResponse();
    if (killed) return killed;
    return NextResponse.json({ preview, applied: applyImport(parsed, input.topics) });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("tick at least")) return jsonError(400, err.message);
    return fromError(err);
  }
}
