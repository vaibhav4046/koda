/** POST /api/tts/latency {turns} -> writes the last 20 turns' stage timings + p50/p90 to traces/voice-latency.json. Numbers only. */
import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody } from "@/lib/api";
import { p, writeJson } from "@/lib/fsio";
import { MAX_TURNS, summarize } from "@/lib/voiceLatency";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ms = z.number().finite().min(0).max(120_000).optional();
const Turn = z.object({ source: z.enum(["voice", "typed"]), at: z.number().finite(), sttFinal: ms, llmFirstToken: ms, ttsFirstAudio: ms, audioStart: ms });
const Body = z.object({ turns: z.array(Turn).max(MAX_TURNS) });

export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const { turns } = body.data;
  const summary = summarize(turns);
  writeJson(p("traces", "voice-latency.json"), { updatedAt: new Date().toISOString(), ...summary, turns });
  return NextResponse.json(summary);
}
