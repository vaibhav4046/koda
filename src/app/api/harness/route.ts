import { NextResponse } from "next/server";
import { loadProfile } from "@/lib/context/cognition";
import { loadHarness, rebuildHarness } from "@/lib/context/harness";
import { listNotes } from "@/lib/vault/obsidian";
import { seedVault } from "@/lib/vault/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  seedVault();
  const harness = loadHarness() ?? rebuildHarness(loadProfile(), listNotes()).harness;
  return NextResponse.json({ harness });
}
