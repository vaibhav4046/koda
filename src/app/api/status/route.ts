import { NextResponse } from "next/server";
import type { SystemStatus } from "@/lib/types";
import { indexStats } from "@/lib/context/indexCache";
import { activeProvider } from "@/lib/llm";
import { verifyAuditChain } from "@/lib/safety/audit";
import { listApprovals } from "@/lib/safety/approvals";
import { killState } from "@/lib/safety/killswitch";
import { loadLastRun } from "@/lib/trace";
import { listNotes } from "@/lib/vault/obsidian";
import { seedVault } from "@/lib/vault/seed";
import { listSchedules } from "@/lib/watch/scheduler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(): NextResponse<SystemStatus> {
  seedVault();
  const kill = killState();
  const audit = verifyAuditChain();
  return NextResponse.json({
    killed: kill !== null,
    killReason: kill?.reason,
    llm: activeProvider(),
    vaultCount: listNotes().length,
    pendingApprovals: listApprovals().length,
    auditEntries: audit.count,
    auditValid: audit.valid,
    lastRun: loadLastRun(),
    schedules: listSchedules(),
    indexCache: indexStats(),
  });
}
