import { statSync } from "node:fs";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { paths, readText } from "@/lib/fsio";
import type { VaultNote } from "@/lib/types";
import { getNote, parseWikilinks } from "@/lib/vault/obsidian";
import { conceptAsNote } from "@/lib/wiki/corpus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BRIEF_SLUG = "reading-brief";

/** vault/reading-brief.md lives outside vault/papers, so expose it as a pseudo-note for the Today view. */
function readBrief(): VaultNote | null {
  const body = readText(paths.brief());
  if (body === null) return null;
  const heading = /^#\s+(.+)$/m.exec(body);
  const title = heading?.[1]?.trim() ?? "Reading brief";
  const filedAt = statSync(paths.brief()).mtime.toISOString();
  return {
    slug: BRIEF_SLUG, title, authors: [], publishedAt: filedAt.slice(0, 10), source: "upload", tags: ["brief"],
    status: "unread", validFrom: filedAt.slice(0, 10), validUntil: null, noveltyDelta: 0, filedAt,
    summary: "", body: heading ? body.replace(heading[0], "").trim() : body, links: parseWikilinks(body), backlinks: [],
  };
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }): Promise<NextResponse> {
  const { slug } = await params;
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug)) return jsonError(400, "invalid slug");
  const note = slug === BRIEF_SLUG ? readBrief() : (getNote(slug) ?? (slug.startsWith("concept-") ? conceptAsNote(slug) : null));
  return note ? NextResponse.json(note) : jsonError(404, `no note ${slug}`);
}
