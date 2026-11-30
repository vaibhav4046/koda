/**
 * CLI: `npm run library:preload -- --count 150 [--days 30] [--underrated 20 | --no-underrated] [--underrated-only] [--dry-run]`
 * Operator bulk-load of real papers (HF Daily Papers, arXiv, OpenAlex classics) into vault/papers.
 * Extractive summaries only (no LLM calls), deduped against the vault, ranked with the Explore scorer
 * against the taste profile, every write gated by policy ("bulk_preload", operator-only) and audited per batch of 25.
 * Notes carry the `preloaded` tag so it stays visible that the operator, not the autonomous agent, filed them.
 */
import type { Paper, VaultNote } from "../src/lib/types";
import { loadEnv, paths, readJson } from "../src/lib/fsio";
import { loadProfile, tasteTopics } from "../src/lib/context/cognition";
import { appendAudit } from "../src/lib/safety/audit";
import { assertNotKilled } from "../src/lib/safety/killswitch";
import { evaluateAction } from "../src/lib/safety/policy";
import { sanitizeUntrusted } from "../src/lib/safety/sanitizer";
import { listNotes, noteExists, writeNote } from "../src/lib/vault/obsidian";
import { DEFAULT_TOPICS, dedupeAgainstVault, preloadNote, rankForPreload, topicFor, type PreloadPick } from "../src/lib/library/preload";
import { getShelf } from "../src/lib/watch/shelves";
import { fetchArxivTopics, fetchHfDays, fetchOpenAlexClassics } from "./preload-sources";

const BATCH = 25;
const UNDERRATED_PAGE = 12;
const ACTOR = "operator";

const arg = (name: string, fallback: number): number => {
  const i = process.argv.indexOf(`--${name}`);
  const v = i >= 0 ? Number(process.argv[i + 1]) : NaN;
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : fallback;
};
const log = (s: string): void => void process.stdout.write(`${s}\n`);

function tasteTopicList(notes: VaultNote[]): string[] {
  const harness = readJson<{ route?: { deepTopics?: string[] } }>(paths.harness(), {});
  // Single taste terms from the profile are noisy ("underline"); the harness deep topics are curated by the router.
  const extra = harness.route?.deepTopics ?? tasteTopics(loadProfile(), notes, 3).map((t) => t.topic);
  const seen = new Set<string>();
  return [...DEFAULT_TOPICS, ...extra].filter((t) => t.length > 3 && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()));
}

function sanitizePaper(p: Paper): { paper: Paper; risk: number } {
  const clean = sanitizeUntrusted(`${p.title}\n${p.abstract}`, p.source);
  const [title, ...rest] = clean.cleanText.split("\n");
  return { paper: { ...p, title: title.trim() || p.title, abstract: rest.join(" ").slice(0, 3000) }, risk: clean.riskScore };
}

interface Filer { file: (pick: PreloadPick, extra?: { tag: string; line: string }) => boolean; flush: () => void; filed: () => number; summary: () => string }

/** Gated, audited writer shared by the main preload and the underrated shelf. One audit entry per 25 notes. */
function makeFiler(vault: VaultNote[], interests: string[], isDry: boolean): Filer {
  const known: VaultNote[] = [...vault];
  let filed = 0;
  let blocked = 0;
  let batch: string[] = [];
  let batchNo = 0;
  let isHalted = false;
  const flush = (): void => {
    if (!batch.length || isDry) return;
    batchNo++;
    appendAudit({ actor: ACTOR, action: "bulk_preload", target: `library batch ${batchNo} (${batch.length} notes)`, decision: "ALLOW", reason: `operator preload, extractive, ${blocked} blocked so far`, input: batch });
    batch = [];
  };
  const file = (pick: PreloadPick, extra?: { tag: string; line: string }): boolean => {
    if (isHalted) return false;
    const { paper, risk } = sanitizePaper(pick.paper);
    const base = preloadNote(paper, pick.topic, known, interests);
    const note = extra ? { ...base, tags: [extra.tag, ...base.tags], body: base.body.replace(/^(> Preloaded by the operator.*)$/m, `$1
> ${extra.line}`) } : base;
    if (noteExists(note.slug)) return false;
    const decision = evaluateAction({ action: "bulk_preload", actor: ACTOR, target: note.slug, riskScore: risk, runIngests: filed });
    if (decision.verdict !== "ALLOW") {
      blocked++;
      appendAudit({ actor: ACTOR, action: "bulk_preload", target: note.slug, decision: decision.verdict, reason: decision.reason, input: note.body });
      isHalted = /cap|kill/.test(decision.reason);
      return false;
    }
    if (!isDry) writeNote(note);
    known.push({ ...note, links: [], backlinks: [] });
    batch.push(note.slug);
    filed++;
    if (batch.length >= BATCH) flush();
    return true;
  };
  const summary = (): string => {
    const byShelf = known.slice(vault.length).reduce<Record<string, number>>((acc, n) => ({ ...acc, [n.tags[0]]: (acc[n.tags[0]] ?? 0) + 1 }), {});
    const shelves = Object.entries(byShelf).map(([t, n]) => `${t} ${n}`).join(", ");
    return `filed ${filed}${isDry ? " (dry run, nothing written)" : ""}, blocked ${blocked}, audit batches ${batchNo}
by shelf: ${shelves}`;
  };
  return { file, flush, filed: () => filed, summary };
}

/** Top underrated papers from the citation shelf (src/lib/watch/shelves.ts), filed with the `underrated` tag. */
async function fileUnderrated(filer: Filer, vault: VaultNote[], topics: string[], want: number): Promise<number> {
  const pages = await Promise.all([0, UNDERRATED_PAGE, 2 * UNDERRATED_PAGE].map((offset) => getShelf("underrated", offset)));
  const shelf = pages.flatMap((p) => p.papers);
  const fresh = new Set(dedupeAgainstVault(shelf, vault).map((p) => p.id));
  let filed = 0;
  for (const p of shelf) {
    if (filed >= want) break;
    if (!fresh.has(p.id)) continue;
    if (filer.file({ paper: p, topic: topicFor(p, topics), score: p.matchScore }, { tag: "underrated", line: `Underrated: ${p.reason}` })) filed++;
  }
  log(`underrated shelf: ${shelf.length} candidates, ${filed} filed`);
  return filed;
}

async function main(): Promise<void> {
  loadEnv();
  assertNotKilled();
  const count = arg("count", 150);
  const days = arg("days", 30);
  const underrated = process.argv.includes("--no-underrated") ? 0 : arg("underrated", 20);
  const isDry = process.argv.includes("--dry-run");
  const isUnderratedOnly = process.argv.includes("--underrated-only");
  const vault = listNotes();
  const topics = tasteTopicList(vault);
  const filer = makeFiler(vault, topics.slice(0, 5), isDry);
  log(`topics: ${topics.join(", ")}`);

  if (!isUnderratedOnly) {
    const pool = [
      ...(await fetchHfDays(days, log)),
      ...(await fetchArxivTopics(topics, 40, log)),
      ...(await fetchOpenAlexClassics(DEFAULT_TOPICS, 4, log)),
    ];
    const picks = rankForPreload(pool, loadProfile(), vault, topics);
    log(`pool ${pool.length} -> ${picks.length} new after dedupe; filing up to ${count}${isDry ? " (dry run)" : ""}`);
    for (const pick of picks) {
      if (filer.filed() >= count) break;
      filer.file(pick);
    }
  }
  if (underrated > 0) await fileUnderrated(filer, vault, topics, underrated);
  filer.flush();
  log(`
${filer.summary()}`);
}

main().catch((err: unknown) => {
  process.stderr.write(`library:preload failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
