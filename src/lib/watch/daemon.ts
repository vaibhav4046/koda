/**
 * The autonomous run: planner -> scout -> sentry -> curator -> scribe -> librarian -> briefer.
 * The kill switch is checked before every step and its AbortSignal reaches every fetch and LLM call.
 */
import type { Paper, RunSummary, VaultNote } from "../types";
import { root } from "../fsio";
import { Tracer, newRunId, saveLastRun } from "../trace";
import { tokenize } from "../context/bm25";
import { confusionRadar, loadProfile, paperText, tasteTopics } from "../context/cognition";
import { rebuildHarness, type Harness } from "../context/harness";
import { appendAudit } from "../safety/audit";
import { KillSwitchError, assertNotKilled, registerJob, releaseJob } from "../safety/killswitch";
import { QUARANTINE_RISK, evaluateAction, limits } from "../safety/policy";
import { sanitizeUntrusted } from "../safety/sanitizer";
import { listDeadlines } from "../vault/deadlines";
import { getNote, listNotes, writeNote } from "../vault/obsidian";
import { seedVault } from "../vault/seed";
import { writeBrief } from "../agents/briefer";
import { buildWeeklyBrief } from "../agents/weeklyBrief";
import { fileIntoNotebooks } from "../notebooks";
import { generateDailyAudio } from "../dailyAudio";
import { curate } from "../agents/curator";
import { runLibrarian } from "../agents/librarian";
import { newWikiRun, writeRaw } from "../wiki/store";
import { composeNote, extractiveSections, llmSections, relatedNotes } from "../agents/scribe";
import { fetchCandidates, fetchPaperMarkdown, type FetchCandidatesOptions } from "./sources";
import { rankPapers } from "./recommender";

export interface RunOptions {
  trigger: RunSummary["trigger"];
  topic?: string;
  baseUrls?: FetchCandidatesOptions["baseUrls"];
  maxNotes?: number;
  /** Trigger-specific steps (the assignment planner): after planning, and after filing just before the brief. */
  hooks?: RunHooks;
}

export interface RunHooks {
  start?: (t: Tracer) => void;
  beforeBrief?: (t: Tracer, filed: string[]) => void;
}

interface Ctx { t: Tracer; signal: AbortSignal; s: RunSummary; harness: Harness | null; interests: string[] }

// One run at a time per vault root (eval sandboxes use their own root).
interface ActiveRun { runId: string; done: Promise<RunSummary> }
const store = globalThis as typeof globalThis & { __kodaActiveRuns?: Map<string, ActiveRun> };
const running: Map<string, ActiveRun> = (store.__kodaActiveRuns ??= new Map());

function checkpoint(ctx: Ctx): void {
  assertNotKilled();
  if (ctx.signal.aborted) throw ctx.signal.reason instanceof Error ? ctx.signal.reason : new KillSwitchError("aborted");
}

function plan(ctx: Ctx, opts: RunOptions): string {
  ctx.t.emit("planner", "step", "Planning run");
  if (seedVault()) ctx.t.emit("planner", "decision", "Empty vault: seeded six starter notes");
  const profile = loadProfile();
  const notes = listNotes();
  const r = rebuildHarness(profile, notes);
  ctx.harness = r.harness;
  ctx.t.emit("planner", "decision", `harness rebuilt v${r.harness.version} (${r.gate}${r.adopted ? ", adopted" : ", kept previous"})`, { oldScore: r.oldScore, newScore: r.newScore, gate: r.gate });
  ctx.interests = tasteTopics(profile, notes, 6).map((t) => t.topic);
  const deadlines = listDeadlines().filter((d) => Date.parse(d.due) - Date.now() < 7 * 86_400_000);
  const confusion = confusionRadar(profile, 3).map((c) => c.term);
  const topic = opts.topic ?? ctx.harness.route.deepTopics[0] ?? ctx.interests[0] ?? "cs.AI";
  ctx.t.emit("planner", "decision", `Topic "${topic}"`, { interests: ctx.interests, confusion, upcomingDeadlines: deadlines.map((d) => d.title) });
  return topic;
}

async function scoutAndSentry(ctx: Ctx, topic: string, opts: RunOptions): Promise<Paper[]> {
  ctx.t.emit("scout", "tool_call", `Fetching Hugging Face, arXiv, OpenAlex for "${topic}"`);
  const { papers, health } = await fetchCandidates({
    topic, signal: ctx.signal, baseUrls: opts.baseUrls,
    onRetry: (i) => ctx.t.emit("scout", "retry", `Retry ${i.attempt} for ${new URL(i.url).host} in ${i.delayMs}ms`, { status: i.status, error: i.error }),
  });
  ctx.t.emit("scout", "tool_result", `${papers.length} candidates`, { health });
  ctx.s.screened = papers.length;
  if (health.snapshot) ctx.t.emit("scout", "guardrail", "All live sources failed: using offline snapshot", { health });
  checkpoint(ctx);
  const clean: Paper[] = [];
  for (const p of papers) {
    const verdict = sanitizeUntrusted(`${p.title}\n${p.abstract}`, p.source);
    const policy = evaluateAction({ action: "ingest_paper", actor: "sentry", target: p.id, riskScore: verdict.riskScore });
    if (policy.verdict === "BLOCK" && verdict.riskScore >= QUARANTINE_RISK) {
      ctx.s.blocked++;
      ctx.t.emit("sentry", "guardrail", `Quarantined "${p.title.slice(0, 60)}"`, { patterns: verdict.blockedPatterns, risk: verdict.riskScore });
      appendAudit({ actor: "sentry", action: "quarantine", target: p.id, decision: "BLOCK", reason: policy.reason, input: p.abstract });
      continue;
    }
    if (verdict.blockedPatterns.length) ctx.t.emit("sentry", "guardrail", `Stripped ${verdict.blockedPatterns.join(", ")} from ${p.id}`);
    const [title, ...rest] = verdict.cleanText.split("\n");
    clean.push({ ...p, title: title.trim() || p.title, abstract: rest.join("\n").trim() });
  }
  ctx.t.emit("sentry", "step", `${clean.length} clean, ${papers.length - clean.length} quarantined`);
  return clean;
}

async function scribe(ctx: Ctx, paper: Paper, novelty: number, notes: VaultNote[]): Promise<string | null> {
  const ingest = evaluateAction({ action: "ingest_paper", actor: "scribe", target: paper.id, runIngests: ctx.s.filed.length });
  if (ingest.verdict !== "ALLOW") {
    ctx.t.emit("scribe", "guardrail", ingest.reason, { paper: paper.id });
    return null;
  }
  let full = "";
  if (paper.arxivId) {
    const md = await fetchPaperMarkdown(paper.arxivId, ctx.signal);
    if (md) full = sanitizeUntrusted(md, "hf-markdown").cleanText;
    ctx.t.emit("scribe", "tool_result", md ? `Full text ${md.length} chars` : "No full text; using abstract");
  }
  checkpoint(ctx);
  let sections = extractiveSections(paper, ctx.interests);
  let provider = "extractive";
  const llmGate = evaluateAction({ action: "llm_call", actor: "scribe", target: paper.id, llmCalls: ctx.s.llmCalls });
  if (llmGate.verdict === "ALLOW") {
    ctx.s.llmCalls++;
    const out = await llmSections(paper, full || paper.abstract, ctx.interests, ctx.signal);
    if (out) {
      sections = out.sections;
      provider = out.llm.provider;
      ctx.s.tokens += out.llm.tokens;
      ctx.t.emit("scribe", "tool_result", `Summarised with ${out.llm.provider} in ${out.llm.latencyMs}ms`, undefined, out.llm.tokens);
    } else ctx.t.emit("scribe", "decision", "LLM unavailable: extractive summary");
  } else ctx.t.emit("scribe", "guardrail", llmGate.reason);
  checkpoint(ctx);
  const links = relatedNotes(paper, notes);
  const note = composeNote(paper, sections, links, novelty, provider);
  const write = evaluateAction({ action: "write_note", actor: "scribe", target: note.slug });
  appendAudit({ actor: "scribe", action: "write_note", target: note.slug, decision: write.verdict, reason: write.reason, input: note.body });
  if (write.verdict !== "ALLOW") return null;
  writeNote(note);
  const raw = writeRaw(newWikiRun("scribe", false), note.slug, `# ${paper.title}

> ${paper.url || paper.id} (${paper.source}), fetched ${note.filedAt}

## Abstract
${paper.abstract}
${full ? `
## Full text (sanitized)
${full}
` : ""}`);
  ctx.t.emit("scribe", "decision", `Filed [[${note.slug}]]`, { links, raw: raw.reason });
  return note.slug;
}

async function execute(ctx: Ctx, opts: RunOptions): Promise<void> {
  checkpoint(ctx);
  const topic = plan(ctx, opts);
  opts.hooks?.start?.(ctx.t);
  checkpoint(ctx);
  const papers = await scoutAndSentry(ctx, topic, opts);
  checkpoint(ctx);
  const profile = loadProfile();
  const notes = listNotes();
  const ranked = rankPapers(papers, profile, notes, { interestTopics: [topic, ...ctx.interests], k: 30, topic }).papers;
  const want = Math.min(opts.maxNotes ?? 3, limits().maxIngests);
  const topicTerms = new Set(tokenize(topic));
  const needed = Math.min(2, topicTerms.size);
  const onTopic = ranked.filter((p) => new Set(tokenize(paperText(p)).filter((t) => topicTerms.has(t))).size >= needed);
  ctx.t.emit("curator", "decision", `${onTopic.length}/${ranked.length} ranked candidates mention "${topic}"`);
  const decisions = curate(onTopic.length >= want ? onTopic : ranked, notes, ctx.harness, want);
  for (const d of decisions) ctx.t.emit("curator", "decision", `${d.keep ? "KEEP" : "drop"} "${d.paper.title.slice(0, 70)}": ${d.reason}`, { id: d.paper.id, novelty: d.novelty });
  ctx.s.skipped = decisions.filter((d) => !d.keep).length;
  for (const d of decisions.filter((x) => x.keep)) {
    checkpoint(ctx);
    try {
      const slug = await scribe(ctx, d.paper, d.novelty, notes);
      if (slug) ctx.s.filed.push(slug);
    } catch (err) {
      if (err instanceof KillSwitchError || ctx.signal.aborted) throw err;
      ctx.t.emit("scribe", "error", `Failed on ${d.paper.id}: ${(err as Error).message}`);
    }
  }
  checkpoint(ctx);
  const lib = await runLibrarian(ctx.t, ctx.s.filed, { signal: ctx.signal, llmCallsUsed: ctx.s.llmCalls, checkpoint: () => checkpoint(ctx) });
  ctx.s.llmCalls += lib.llmCalls;
  checkpoint(ctx);
  opts.hooks?.beforeBrief?.(ctx.t, ctx.s.filed);
  const gate = evaluateAction({ action: "update_brief", actor: "briefer", target: "reading-brief.md" });
  if (gate.verdict === "ALLOW") {
    const filed = ctx.s.filed.map((s) => getNote(s)).filter((n): n is VaultNote => n !== null);
    writeBrief(buildWeeklyBrief(new Date(), { runId: ctx.s.runId, startedAt: ctx.s.startedAt, trigger: ctx.s.trigger, topic, filed: ctx.s.filed }));
    appendAudit({ actor: "briefer", action: "update_brief", target: "reading-brief.md", decision: "ALLOW", reason: `${filed.length} new notes`, input: ctx.s.filed });
    ctx.t.emit("briefer", "step", "Friday reading brief rebuilt (weekly)", { filed: ctx.s.filed });
  }
  const filedNotes = ctx.s.filed.map((s) => getNote(s)).filter((n): n is VaultNote => n !== null);
  const changes = fileIntoNotebooks(filedNotes);
  for (const c of changes) {
    ctx.t.emit("briefer", "decision", `Added ${c.slugs.length} paper${c.slugs.length === 1 ? "" : "s"} to notebook '${c.title}'`, { slugs: c.slugs });
  }
  if (changes.some((c) => c.title === "Daily Curiosity")) await morningAudio(ctx);
}

/** Script only (no TTS): audio is synthesized on play, which keeps the voice quota for what is actually heard. */
async function morningAudio(ctx: Ctx): Promise<void> {
  const gate = evaluateAction({ action: "llm_call", actor: "briefer", target: "daily-audio", llmCalls: ctx.s.llmCalls });
  if (gate.verdict !== "ALLOW") return void ctx.t.emit("briefer", "guardrail", `Morning audio skipped: ${gate.reason}`);
  try {
    const audio = await generateDailyAudio(ctx.signal);
    ctx.s.llmCalls += 1;
    if (audio) ctx.t.emit("briefer", "step", `Morning audio ready: ${audio.slugs.length} papers · ~${audio.minutes} min`, { slugs: audio.slugs, provider: audio.result.provider });
  } catch (err) {
    if (err instanceof KillSwitchError || ctx.signal.aborted) throw err;
    ctx.t.emit("briefer", "error", `Morning audio failed: ${(err as Error).message}`);
  }
}

/**
 * Starts a run in the background; `done` resolves with the final summary (never rejects).
 * Idempotent: while a run is active, callers join it instead of starting a second one.
 */
/** Assumption behind the "time saved" headline: screening one abstract by hand takes about 2 minutes. */
const MANUAL_MINUTES_PER_ABSTRACT = 2;

export function startRun(opts: RunOptions): { runId: string; done: Promise<RunSummary>; joined: boolean } {
  const key = root();
  const active = running.get(key);
  if (active) return { ...active, joined: true };
  const runId = newRunId();
  const t = new Tracer(runId);
  const s: RunSummary = { runId, trigger: opts.trigger, startedAt: new Date().toISOString(), status: "running", filed: [], skipped: 0, blocked: 0, llmCalls: 0, tokens: 0, costUsd: 0, screened: 0 };
  const signal = registerJob(runId);
  const ctx: Ctx = { t, signal, s, harness: null, interests: [] };
  t.emit("system", "run_start", `Run started (${opts.trigger})`, { topic: opts.topic });
  const done = execute(ctx, opts)
    .then(() => {
      s.status = "completed";
    })
    .catch((err: unknown) => {
      const killed = err instanceof KillSwitchError || signal.aborted;
      s.status = killed ? "killed" : "failed";
      t.emit("system", killed ? "kill" : "error", killed ? `Halted by kill switch: ${(err as Error).message}` : `Run failed: ${(err as Error).message}`);
    })
    .then(() => {
      releaseJob(runId);
      running.delete(key);
      s.endedAt = new Date().toISOString();
      s.seconds = Math.round((Date.parse(s.endedAt) - Date.parse(s.startedAt)) / 1000);
      s.estManualMinutes = (s.screened ?? 0) * MANUAL_MINUTES_PER_ABSTRACT;
      // Free-tier providers bill $0; costUsd stays an honest 0.
      t.emit("system", "run_end", `Run ${s.status}: filed ${s.filed.length}, skipped ${s.skipped}, blocked ${s.blocked}`, { ...s, pricing: "free tier, $0" }, s.tokens);
      saveLastRun(s);
      return s;
    });
  running.set(key, { runId, done });
  return { runId, done, joined: false };
}

export const runAgent = (opts: RunOptions): Promise<RunSummary> => startRun(opts).done;
