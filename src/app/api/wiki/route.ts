import { NextResponse } from "next/server";
import { fromError } from "@/lib/api";
import { readText } from "@/lib/fsio";
import { listConcepts } from "@/lib/wiki/compile";
import { lastLint } from "@/lib/wiki/lint";
import { readLog, wikiPaths } from "@/lib/wiki/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  try {
    const concepts = listConcepts()
      .map((c) => ({ slug: c.slug, title: c.title, sources: c.sources.map((s) => s.slug), contradictions: c.tensions.length, updated: c.updated }))
      .sort((a, b) => b.sources.length - a.sources.length || a.slug.localeCompare(b.slug));
    return NextResponse.json({ index: readText(wikiPaths.index()) ?? "", log: readLog(30), concepts, lint: lastLint() });
  } catch (err) {
    return fromError(err);
  }
}
