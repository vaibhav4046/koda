import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError } from "@/lib/api";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import { buildGreeting, sparkLine, speakableTitle } from "@/lib/greeting";
import type { FocusPaper } from "@/lib/greeting";
import { loadSettings } from "@/lib/settings";
import { loadLastRun } from "@/lib/trace";
import { listDeadlines } from "@/lib/vault/deadlines";
import { getNote, listNotes } from "@/lib/vault/obsidian";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Query = z.object({
  focus: z
    .string()
    .max(1200)
    .optional()
    .transform((s) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(120).regex(/^[a-z0-9-]+$/i, "bad slug")).max(8)),
  origin: z.enum(["paper", "stack", "topbar", "notebook"]).optional(),
});

/**
 * GET /api/call[?focus=slug1,slug2&origin=paper] -> { greeting, focus: {slug,title,spark}[] }: the owl's opening line, built only
 * from real state (last run, filed notes, deadlines) or, with focus, from those notes. Unknown slugs are ignored.
 */
export function GET(req: Request): NextResponse {
  const params = new URL(req.url).searchParams;
  const parsed = Query.safeParse({ focus: params.get("focus") ?? undefined, origin: params.get("origin") ?? undefined });
  if (!parsed.success) return jsonError(400, parsed.error.issues.map((i) => `${i.path.join(".") || "query"}: ${i.message}`).join("; "));
  try {
    seedVault();
    const lastRun = loadLastRun();
    const focus: FocusPaper[] = parsed.data.focus
      .map((slug) => getNote(slug))
      .filter((n): n is NonNullable<typeof n> => n !== null)
      .map(({ slug, title, summary }) => ({ slug, title, summary }));
    const filedTitles = (lastRun?.filed ?? []).map((slug) => getNote(slug)?.title).filter((t): t is string => Boolean(t));
    const greeting = buildGreeting({
      avatar: loadSettings().avatar ?? DEFAULT_AVATAR,
      origin: parsed.data.origin,
      focus,
      lastRun,
      deadlines: listDeadlines(),
      filedTitles,
      libraryCount: listNotes().length,
    });
    const cards = focus.map((f) => ({ slug: f.slug, title: speakableTitle(f.title), spark: sparkLine(f.summary) }));
    return NextResponse.json({ greeting, focus: cards });
  } catch (err) {
    return fromError(err);
  }
}
