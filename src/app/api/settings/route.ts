import { NextResponse } from "next/server";
import { z } from "zod";
import { fromError, jsonError, killedResponse, parseBody } from "@/lib/api";
import { loadProfile, tasteTopics } from "@/lib/context/cognition";
import { FolderError, scanFolder } from "@/lib/interests";
import { AVATAR_IDS } from "@/lib/avatars";
import { loadSettings, saveAvatar, saveOnboarding } from "@/lib/settings";
import { listNotes } from "@/lib/vault/obsidian";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/settings -> { settings, suggestedTopics } (suggestions come from the taste profile + vault). */
export function GET(): NextResponse {
  try {
    seedVault();
    const suggestedTopics = tasteTopics(loadProfile(), listNotes(), 10).map((t) => t.topic).filter((t) => t.length > 2 && !/^\d+$/.test(t));
    return NextResponse.json({ settings: loadSettings(), suggestedTopics });
  } catch (err) {
    return fromError(err);
  }
}

const Topic = z.string().trim().min(2).max(60);
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("scan"), folder: z.string().trim().min(1).max(400) }),
  z.object({ action: z.literal("avatar"), avatar: z.enum(AVATAR_IDS) }),
  z.object({
    action: z.literal("save"),
    topics: z.array(Topic).min(1).max(12),
    folder: z.object({ path: z.string().trim().min(1).max(400), files: z.number().int().min(0).max(200) }).optional(),
    automation: z.object({ mode: z.enum(["auto", "manual"]), hour: z.number().int().min(0).max(23), minute: z.number().int().min(0).max(59) }),
  }),
]);

/** POST {action:"scan", folder} -> FolderScan | {action:"avatar", avatar} -> { settings } | {action:"save", ...} -> { settings }. */
export async function POST(req: Request): Promise<NextResponse> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  try {
    if (body.data.action === "scan") return NextResponse.json(scanFolder(body.data.folder));
    const killed = killedResponse();
    if (killed) return killed;
    if (body.data.action === "avatar") return NextResponse.json({ settings: saveAvatar(body.data.avatar) });
    const { topics, folder, automation } = body.data;
    return NextResponse.json({ settings: saveOnboarding({ topics, folder, automation }) });
  } catch (err) {
    if (err instanceof FolderError) return jsonError(400, err.message);
    return fromError(err);
  }
}
