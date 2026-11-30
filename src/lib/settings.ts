/**
 * First-run choices in .koda/settings.json: study topics, an optional folder KODA learned from,
 * and whether the library updates itself every morning (automatic) or only on Run (manual).
 */
import path from "node:path";
import type { AvatarId } from "./avatars";
import { p, readJson, writeJson } from "./fsio";
import { applySignal, loadProfile, saveProfile } from "./context/cognition";
import { rebuildHarness } from "./context/harness";
import { appendAudit } from "./safety/audit";
import { listNotes } from "./vault/obsidian";
import { setAutoSchedules } from "./watch/scheduler";

export interface Automation { mode: "auto" | "manual"; hour: number; minute: number; decidedAt: string }
export interface FolderSource { name: string; files: number; scannedAt: string }
export interface Settings {
  automation?: Automation;
  topics?: string[];
  folder?: FolderSource;
  avatar?: AvatarId;
  /** Privacy & consent: never send spoken text to ElevenLabs; /api/tts answers 501 so the browser voice is used. */
  browserVoiceOnly?: boolean;
  /** "Re-run setup": onboarding shows again until it is saved. */
  setupPending?: boolean;
}

export interface OnboardingInput {
  topics: string[];
  folder?: { path: string; files: number };
  automation: { mode: "auto" | "manual"; hour: number; minute: number };
}

/** Daily sweeps run one watch per topic; three keeps the morning run short and within free-tier limits. */
export const MAX_AUTO_TOPICS = 3;

const file = () => p(".koda", "settings.json");
export const loadSettings = (): Settings => readJson<Settings>(file(), {});
export const saveSettings = (next: Settings): void => writeJson(file(), next);

/** Records each new topic as an `authored` taste signal (the strongest positive signal the user can give). */
function recordInterests(topics: string[], previous: string[]): string[] {
  const fresh = topics.filter((t) => !previous.includes(t));
  if (!fresh.length) return fresh;
  const now = new Date().toISOString();
  let profile = loadProfile();
  for (const topic of fresh) {
    profile = applySignal(profile, { id: `interest:${topic}`, title: topic, abstract: topic, tags: [topic], publishedAt: now, upvotes: 0 }, "authored");
  }
  saveProfile(profile);
  return fresh;
}

export function saveOnboarding(input: OnboardingInput, actor = "operator"): Settings {
  const prev = loadSettings();
  const topics = [...new Set(input.topics.map((t) => t.trim().toLowerCase()).filter(Boolean))];
  const fresh = recordInterests(topics, prev.topics ?? []);
  const harness = rebuildHarness(loadProfile(), listNotes());
  appendAudit({ actor, action: "set_interests", target: "profile", decision: "ALLOW", reason: `${topics.length} topics (${fresh.length} new, authored signals); harness v${harness.harness.version} ${harness.gate}`, input: topics });

  let folder = prev.folder;
  if (input.folder) {
    // Only the folder's name and file count are kept; the path itself is hashed into the audit entry.
    folder = { name: path.basename(input.folder.path), files: input.folder.files, scannedAt: new Date().toISOString() };
    appendAudit({ actor, action: "learn_from_folder", target: folder.name, decision: "ALLOW", reason: `read names of ${input.folder.files} files locally; nothing sent to an LLM`, input: input.folder.path });
  }

  const { mode, hour, minute } = input.automation;
  const schedules = setAutoSchedules(mode === "auto" ? topics.slice(0, MAX_AUTO_TOPICS) : [], hour, minute);
  const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  appendAudit({
    actor, action: "set_automation", target: mode, decision: "ALLOW",
    reason: mode === "auto" ? `daily sweep at ${time} for ${topics.slice(0, MAX_AUTO_TOPICS).join(", ")}` : "manual: runs only when the user presses Run",
    input: { mode, hour, minute, schedules: schedules.map((s) => s.id) },
  });

  const next: Settings = { ...prev, topics, folder, automation: { mode, hour, minute, decidedAt: new Date().toISOString() }, setupPending: undefined };
  writeJson(file(), next);
  return next;
}

/** Saves the call avatar (chief of staff) and audits the change. Other settings are kept as they are. */
export function saveAvatar(avatar: AvatarId, actor = "operator"): Settings {
  const prev = loadSettings();
  const next: Settings = { ...prev, avatar };
  writeJson(file(), next);
  appendAudit({ actor, action: "set_avatar", target: avatar, decision: "ALLOW", reason: `call avatar ${prev.avatar ?? "default"} -> ${avatar}`, input: { avatar } });
  return next;
}
