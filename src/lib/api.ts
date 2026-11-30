/** Route helpers: one error envelope and zod body parsing. */
import { NextResponse } from "next/server";
import type { z } from "zod";
import { KillSwitchError, isKilled } from "./safety/killswitch";

export const jsonError = (status: number, error: string, code?: string): NextResponse =>
  NextResponse.json(code ? { error, code } : { error }, { status });

const KILLED_CODE = "KILLED_BY_OPERATOR";

export async function parseBody<T extends z.ZodTypeAny>(req: Request, schema: T): Promise<{ data: z.infer<T> } | { error: NextResponse }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { error: jsonError(400, "body must be JSON") };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: jsonError(400, parsed.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ")) };
  return { data: parsed.data };
}

export const killedResponse = (): NextResponse | null => (isKilled() ? jsonError(503, "kill switch engaged; writes are halted", KILLED_CODE) : null);

/** Maps thrown errors to a status: kill switch -> 503, anything else -> 500. */
export function fromError(err: unknown): NextResponse {
  if (err instanceof KillSwitchError) return jsonError(503, err.message, KILLED_CODE);
  return jsonError(500, err instanceof Error ? err.message : "internal error");
}
