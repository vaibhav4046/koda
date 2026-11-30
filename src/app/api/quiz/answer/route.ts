import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, killedResponse, parseBody } from "@/lib/api";
import { applyAnswer, freshState, loadMastery, loadSignals, priorFor, saveMastery } from "@/lib/mastery";
import { appendAudit } from "@/lib/safety/audit";
import { listNotes } from "@/lib/vault/obsidian";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  questionId: z.string().min(1).max(64),
  concept: z.string().min(1).max(80),
  correct: z.boolean(),
  level: z.enum(["easy", "medium", "hard"]),
});

/** Records one answer: BKT + Leitner update. The audit log keeps counts only, never the answer itself. */
export async function POST(req: Request): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    const { concept, correct } = body.data;
    const now = new Date();
    const store = loadMastery();
    const before = store[concept] ?? freshState(priorFor(concept, listNotes().filter((n) => n.tags[0]?.toLowerCase() === concept), loadSignals()), now);
    const after = applyAnswer(before, correct, now);
    saveMastery({ ...store, [concept]: after });
    appendAudit({ actor: "quiz", action: "quiz_answer", target: concept, decision: "INFO", reason: `seen ${after.seen}, missed ${after.wrong}, box ${after.box}`, input: { seen: after.seen, wrong: after.wrong } });
    return NextResponse.json({ concept, pBefore: before.p, p: after.p, box: after.box, due: after.due });
  } catch (err) {
    return fromError(err);
  }
}
