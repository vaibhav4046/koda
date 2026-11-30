/** Explore feed + feedback loop: like files the paper, every signal updates taste and rebuilds the harness. */
import type { ExploreResponse, Paper } from "./types";
import { p, readJson, writeJson } from "./fsio";
import { applySignal, loadProfile, saveProfile, tasteTopics, type Signal } from "./context/cognition";
import { loadHarness, rebuildHarness } from "./context/harness";
import { appendAudit } from "./safety/audit";
import { listNotes } from "./vault/obsidian";
import { seedVault } from "./vault/seed";
import { ingestPaper } from "./ingest";
import { fetchCandidates } from "./watch/sources";
import { rankPapers } from "./watch/recommender";
import { fetchWebExtras } from "./watch/feeds/extras";

const feedFile = () => p(".koda", "feed.json");

export async function getExplore(signal?: AbortSignal): Promise<ExploreResponse> {
  seedVault();
  const profile = loadProfile();
  const notes = listNotes();
  const harness = loadHarness();
  const topics = tasteTopics(profile, notes, 8);
  const [{ papers, health }, web] = await Promise.all([fetchCandidates({ signal }), fetchWebExtras(topics.map((t) => t.topic), signal)]);
  const ranked = rankPapers([...papers, ...web.papers], profile, notes, { interestTopics: harness?.keep.mustMatchAny ?? topics.map((t) => t.topic) });
  writeJson(feedFile(), ranked.papers);
  return { papers: ranked.papers, taste: topics, sources: { ...health, ...web.health }, funnel: ranked.funnel };
}

export const lastFeed = (): Paper[] => readJson<Paper[]>(feedFile(), []);

export type FeedbackAction = "like" | "dislike" | "open" | "skip";

export interface FeedbackResult { ok: boolean; filed?: string; message: string; harnessVersion?: number }

export async function recordFeedback(paper: Paper, action: FeedbackAction, position?: number, actor = "operator"): Promise<FeedbackResult> {
  const profile = applySignal(loadProfile(), paper, action as Signal, position);
  saveProfile(profile);
  appendAudit({ actor, action: `feedback_${action}`, target: paper.id, decision: "INFO", reason: position === undefined ? action : `${action} at position ${position}`, input: paper.title });
  let filed: string | undefined;
  let message = `recorded ${action}`;
  if (action === "like") {
    const res = await ingestPaper(paper, "operator");
    if (res.status === "filed") filed = res.slug;
    message = res.status === "filed" ? `filed [[${res.slug}]]` : res.status === "blocked" ? `not filed: ${res.reason}` : `awaiting approval ${res.approvalId}`;
  }
  const rebuilt = rebuildHarness(profile, listNotes());
  return { ok: true, filed, message, harnessVersion: rebuilt.harness.version };
}
