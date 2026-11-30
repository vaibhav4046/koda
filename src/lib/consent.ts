/**
 * Consent ledger: what KODA holds about the user and how to withdraw it. Forgetting reverses taste signals
 * exactly where it can (imports keep the vector they added) and never touches vault notes.
 */
import { DECAY, SIGNAL_WEIGHT, loadProfile, saveProfile, type Profile, type Signal } from "./context/cognition";
import { termVector, type SparseVec } from "./context/bm25";
import { rebuildHarness } from "./context/harness";
import { p, readJson, writeJson } from "./fsio";
import type { ImportKind } from "./importers/topics";
import { appendAudit } from "./safety/audit";
import { loadSettings, saveSettings } from "./settings";
import { listNotes } from "./vault/obsidian";
import { setAutoSchedules } from "./watch/scheduler";

export interface ImportRecord {
  id: string;
  kind: ImportKind;
  at: string;
  total: number;
  kept: number;
  topics: string[];
  ids: string[];
  signal: Signal;
  vec: SparseVec;
  /** Profile signal counters right after this import, used to undo the decay applied since. */
  tasteSeq: number;
  signalSeq: number;
}

const logFile = () => p(".koda", "imports.json");
export const listImports = (): ImportRecord[] => readJson<ImportRecord[]>(logFile(), []);
const totalSignals = (pr: Profile) => Object.values(pr.counts).reduce((s, n) => s + n, 0);

export function recordImport(rec: Omit<ImportRecord, "tasteSeq" | "signalSeq">, after: Profile): void {
  writeJson(logFile(), [...listImports(), { ...rec, tasteSeq: totalSignals(after), signalSeq: after.counts[rec.signal] }]);
}

/** Subtracts `amount × vec` from existing terms; a term that would flip sign is dropped instead. */
function subtract(base: SparseVec, vec: SparseVec, amount: number): SparseVec {
  const out = { ...base };
  for (const [k, v] of Object.entries(vec)) {
    if (!(k in out)) continue;
    const next = out[k] - amount * v;
    if (Math.abs(next) < 1e-3 || Math.sign(next) !== Math.sign(out[k])) delete out[k];
    else out[k] = next;
  }
  return out;
}

/** Zeroes every term of `words` in the taste and the given signal vector ("stop using these words"). */
function zeroTerms(pr: Profile, words: string[], signal: Signal): Profile {
  const drop = new Set(Object.keys(termVector(words.join(" "))));
  const keep = (v: SparseVec) => Object.fromEntries(Object.entries(v).filter(([k]) => !drop.has(k)));
  return { ...pr, taste: keep(pr.taste), signals: { ...pr.signals, [signal]: keep(pr.signals[signal]) } };
}

function finish(profile: Profile, action: string, target: string, reason: string, input: unknown): number {
  saveProfile(profile);
  const rebuilt = rebuildHarness(profile, listNotes());
  appendAudit({ actor: "operator", action, target, decision: "INFO", reason: `${reason}; vault notes untouched; harness v${rebuilt.harness.version}`, input });
  return rebuilt.harness.version;
}

export function forgetImport(id: string): number {
  const rec = listImports().find((r) => r.id === id);
  if (!rec) throw new Error("that import is not on record");
  const pr = loadProfile();
  const weight = SIGNAL_WEIGHT[rec.signal];
  const tasteScale = weight * DECAY ** Math.max(0, totalSignals(pr) - rec.tasteSeq);
  const signalScale = Math.abs(weight) * DECAY ** Math.max(0, pr.counts[rec.signal] - rec.signalSeq);
  const ids = new Set(rec.ids);
  const next: Profile = {
    ...pr,
    taste: subtract(pr.taste, rec.vec, tasteScale),
    signals: { ...pr.signals, [rec.signal]: subtract(pr.signals[rec.signal], rec.vec, signalScale) },
    counts: { ...pr.counts, [rec.signal]: Math.max(0, pr.counts[rec.signal] - 1) },
    liked: pr.liked.filter((x) => !ids.has(x)),
  };
  writeJson(logFile(), listImports().filter((r) => r.id !== id));
  return finish(next, `forget_import_${rec.kind}`, "profile", `removed one '${rec.signal}' signal (${rec.topics.length} topics, ${rec.ids.length} ids)`, { id, kind: rec.kind });
}

/** Folder interests: forget the onboarding topics + folder record; daily sweeps keep their time but lose topics. */
export function forgetFolderTopics(): number {
  const s = loadSettings();
  const topics = s.topics ?? [];
  const next = zeroTerms(loadProfile(), topics, "authored");
  if (s.automation?.mode === "auto") setAutoSchedules([], s.automation.hour, s.automation.minute);
  saveSettings({ ...s, topics: [], folder: undefined });
  return finish(next, "forget_interest_topics", "profile", `stopped using ${topics.length} interest topics${s.folder ? " and the folder record" : ""}`, { topics: topics.length });
}

export function setBrowserVoiceOnly(isOn: boolean): void {
  saveSettings({ ...loadSettings(), browserVoiceOnly: isOn });
  appendAudit({ actor: "operator", action: "set_voice_privacy", target: isOn ? "browser_only" : "neural", decision: "INFO", reason: isOn ? "spoken text stays on this device (browser voice)" : "spoken text may be sent to ElevenLabs for the avatar voice", input: { isOn } });
}

export function requestSetupRerun(): void {
  saveSettings({ ...loadSettings(), setupPending: true });
  appendAudit({ actor: "operator", action: "rerun_setup", target: "settings", decision: "INFO", reason: "onboarding reopened from Privacy & consent", input: null });
}

export interface ConsentState {
  automation: ReturnType<typeof loadSettings>["automation"] | null;
  folder: ReturnType<typeof loadSettings>["folder"] | null;
  topics: string[];
  imports: Omit<ImportRecord, "vec" | "ids" | "topics" | "tasteSeq" | "signalSeq">[];
  voice: { avatar: string | null; browserOnly: boolean; elevenConfigured: boolean };
}

export function consentState(): ConsentState {
  const s = loadSettings();
  return {
    automation: s.automation ?? null,
    folder: s.folder ?? null,
    topics: s.topics ?? [],
    // Topic words and ids stay server-side; the panel shows counts and dates only.
    imports: listImports().map(({ id, kind, at, total, kept, signal }) => ({ id, kind, at, total, kept, signal })),
    voice: { avatar: s.avatar ?? null, browserOnly: Boolean(s.browserVoiceOnly), elevenConfigured: Boolean(process.env.ELEVENLABS_API_KEY) },
  };
}
