/**
 * Preview + apply for history imports. Everything runs locally: the raw file is parsed in memory and dropped;
 * only the kept topics become ONE typed taste signal (one blend, so existing taste decays once, not per record),
 * and the audit entry records counts only, never titles.
 */
import path from "node:path";
import { termVector } from "../context/bm25";
import { applySignal, loadProfile, paperText, saveProfile, type Signal } from "../context/cognition";
import { recordImport } from "../consent";
import { rebuildHarness } from "../context/harness";
import { scanFolder } from "../interests";
import { appendAudit } from "../safety/audit";
import { listNotes } from "../vault/obsidian";
import { parseBibtex } from "./bibtex";
import { parseRis } from "./ris";
import { parseTakeout } from "./takeout";
import type { ImportKind, ParsedImport } from "./topics";

/** Your own bibliography is the strongest signal; watched videos and folder files are light "open" evidence. */
/** A Notion workspace export is your own writing, so it counts as "authored", like your bibliography. */
export const SIGNAL_FOR: Record<ImportKind, Signal> = { bibtex: "authored", ris: "authored", notion: "authored", takeout: "open", drive: "open" };
const MAX_IDS = 200;

export function parseImport(kind: Exclude<ImportKind, "drive">, text: string): ParsedImport {
  if (kind === "takeout") return parseTakeout(text);
  return kind === "bibtex" ? parseBibtex(text) : parseRis(text);
}

/** Drive for desktop or an extracted Notion "Markdown & CSV" export: same local scan (names + first 2 KB of .md). */
export function parseDrive(folder: string, kind: "drive" | "notion" = "drive"): ParsedImport & { folderName: string } {
  const scan = scanFolder(folder);
  const n = scan.topics.length;
  return {
    kind, total: scan.files, kept: scan.files, ids: [], folderName: path.basename(scan.folder),
    topics: scan.topics.map((topic, i) => ({ topic, weight: Number((1 - i / Math.max(1, n)).toFixed(3)) })),
  };
}

export interface ApplyResult { signal: Signal; topics: string[]; ids: number; harnessVersion: number }

export function applyImport(parsed: ParsedImport, keep: string[], actor = "operator"): ApplyResult {
  const wanted = new Set(keep.map((t) => t.toLowerCase()));
  const topics = parsed.topics.filter((t) => wanted.has(t.topic));
  if (topics.length === 0) throw new Error("tick at least one topic to apply");
  // Heavier topics repeat (1-3x) so the term vector keeps their relative weight.
  const text = topics.flatMap((t) => Array<string>(1 + Math.round(2 * t.weight)).fill(t.topic)).join(" ");
  const signal = SIGNAL_FOR[parsed.kind];
  const now = new Date().toISOString();
  const pseudo = { id: `import:${parsed.kind}:${Date.now()}`, title: topics.map((t) => t.topic).join(" "), abstract: text, tags: topics.slice(0, 4).map((t) => t.topic), publishedAt: now, upvotes: 0 };
  const after = applySignal(loadProfile(), pseudo, signal);
  const ids = parsed.ids.slice(0, MAX_IDS);
  const profile = { ...after, liked: [...new Set([...after.liked.filter((id) => id !== pseudo.id), ...ids])] };
  saveProfile(profile);
  // Logged (server-side only) so Privacy & consent can subtract exactly this signal later.
  recordImport({ id: pseudo.id, kind: parsed.kind, at: now, total: parsed.total, kept: parsed.kept, topics: topics.map((t) => t.topic), ids, signal, vec: termVector(paperText(pseudo)) }, profile);
  const rebuilt = rebuildHarness(profile, listNotes());
  appendAudit({
    actor, action: `import_${parsed.kind}`, target: "profile", decision: "INFO",
    reason: `${parsed.total} records, ${parsed.kept} kept -> ${topics.length} topics as one '${signal}' signal; ${ids.length} ids marked read; parsed locally, raw file not stored`,
    input: { kind: parsed.kind, total: parsed.total, kept: parsed.kept, topics: topics.length, ids: ids.length },
  });
  return { signal, topics: topics.map((t) => t.topic), ids: ids.length, harnessVersion: rebuilt.harness.version };
}
