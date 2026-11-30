import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { fromError, jsonError } from "@/lib/api";
import { isDue, loadMastery, loadSignals, scopeStates, selectNext } from "@/lib/mastery";
import { getNotebook } from "@/lib/notebooks";
import { generateStudy } from "@/lib/study";
import { listNotes } from "@/lib/vault/obsidian";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;

function scopeSlugs(url: URL): string[] | null {
  const nb = url.searchParams.get("notebook");
  if (nb) return getNotebook(nb)?.slugs ?? null;
  const raw = url.searchParams.get("slugs");
  if (!raw) return [];
  const slugs = raw.split(",").filter(Boolean).slice(0, 50);
  return slugs.every((s) => SLUG.test(s)) ? slugs : null;
}

/** Picks the due-or-weakest concept in scope, sets the level from p(known), returns one grounded question. */
export async function GET(req: Request): Promise<NextResponse> {
  const scope = scopeSlugs(new URL(req.url));
  if (scope === null) return jsonError(400, "unknown notebook or invalid slugs");
  try {
    seedVault();
    const now = new Date();
    const notes = listNotes().filter((n) => !scope.length || scope.includes(n.slug));
    const { states, slugsBy } = scopeStates(notes, loadMastery(), loadSignals(), now);
    const pick = selectNext(states, now);
    if (!pick) return jsonError(404, "no tagged notes in scope to quiz on");
    const result = await generateStudy("quiz", slugsBy.get(pick.concept), req.signal, pick.level);
    const quiz = result.quiz ?? [];
    if (!quiz.length) return jsonError(404, `could not build a question for ${pick.concept}`);
    const q = quiz[pick.state.seen % quiz.length];
    return NextResponse.json({
      questionId: crypto.createHash("sha1").update(q.question).digest("hex").slice(0, 16),
      concept: pick.concept,
      level: pick.level,
      reason: pick.reason,
      p: pick.state.p,
      box: pick.state.box,
      question: q,
      citations: result.citations.filter((c) => c.id === q.cite),
      provider: result.provider,
      dueCount: Object.values(states).filter((s) => isDue(s, now)).length,
      concepts: Object.entries(states).map(([concept, s]) => ({ concept, p: s.p, due: isDue(s, now) })),
    });
  } catch (err) {
    return fromError(err);
  }
}
