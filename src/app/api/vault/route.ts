import { NextResponse } from "next/server";
import { z } from "zod";
import { callTool, ToolError } from "../../../../mcp/core";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { addUserNote } from "@/lib/ingest";
import type { NoteCard } from "@/lib/types";
import { listDeadlines } from "@/lib/vault/deadlines";
import { graphEdges, listNotes } from "@/lib/vault/obsidian";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  seedVault();
  const notes = listNotes();
  const cards: NoteCard[] = notes.map(({ body: _body, ...card }) => card);
  return NextResponse.json({ notes: cards, deadlines: listDeadlines(), graph: graphEdges(notes) });
}

const Body = z.object({
  title: z.string().min(2).max(140),
  text: z.string().min(1).max(20_000).optional(),
  url: z.string().url().max(500).optional(),
}).refine((b) => b.text || b.url, { message: "provide text or url" });

const ARXIV_ID = /arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})(?:v\d+)?/i;

export async function POST(req: Request): Promise<NextResponse> {
  const killed = killedResponse();
  if (killed) return killed;
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const { title, text, url } = body.data;
  try {
    if (text) return NextResponse.json(addUserNote(title, text, "operator"));
    const id = ARXIV_ID.exec(url ?? "")?.[1];
    if (!id) return jsonError(400, "only arxiv.org/abs or /pdf URLs can be ingested");
    const out = await callTool("koda_ingest_paper", { arxivId: id });
    if (out.isError) return jsonError(502, out.content[0]?.text ?? "ingest failed");
    return NextResponse.json(JSON.parse(out.content[0].text) as unknown);
  } catch (err) {
    if (err instanceof ToolError) return jsonError(err.code === -32003 ? 503 : 400, err.message);
    return fromError(err);
  }
}
