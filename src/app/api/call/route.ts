import { NextResponse } from "next/server";
import { fromError } from "@/lib/api";
import { DEFAULT_AVATAR } from "@/lib/avatars";
import { loadSettings } from "@/lib/settings";
import { loadLastRun } from "@/lib/trace";
import { listDeadlines } from "@/lib/vault/deadlines";
import { getNote, listNotes } from "@/lib/vault/obsidian";
import { seedVault } from "@/lib/vault/seed";
import { composeGreeting } from "@/lib/voice";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/call -> { greeting }: the owl's opening line, built only from the last run, filed notes and deadlines. */
export function GET(): NextResponse {
  try {
    seedVault();
    const lastRun = loadLastRun();
    const filedTitles = (lastRun?.filed ?? []).map((slug) => getNote(slug)?.title).filter((t): t is string => Boolean(t));
    const greeting = composeGreeting({ lastRun, filedTitles, deadlines: listDeadlines(), libraryCount: listNotes().length, avatar: loadSettings().avatar ?? DEFAULT_AVATAR });
    return NextResponse.json({ greeting });
  } catch (err) {
    return fromError(err);
  }
}
