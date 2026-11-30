import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { RunSummary } from "@/lib/types";
import { useTempRoot } from "./helpers";

const runAgent = vi.fn(
  async (opts: { trigger: RunSummary["trigger"]; topic?: string }): Promise<RunSummary> => ({
    runId: `run_${opts.topic}`, trigger: opts.trigger, startedAt: new Date().toISOString(), status: "completed", filed: [], skipped: 0, blocked: 0, llmCalls: 0, tokens: 0, costUsd: 0,
  }),
);
vi.mock("@/lib/watch/daemon", () => ({ runAgent }));

const { listSchedules, setAutoSchedules, tick } = await import("@/lib/watch/scheduler");
const { saveOnboarding, loadSettings } = await import("@/lib/settings");
const { loadProfile } = await import("@/lib/context/cognition");
const { readAudit } = await import("@/lib/safety/audit");
const { FolderError, topicsFromText, validateFolder } = await import("@/lib/interests");

const at = (h: number, m = 0) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};

describe("daily automation", () => {
  useTempRoot();

  it("catches up once on the first tick after the scheduled time, then not again that day", async () => {
    runAgent.mockClear();
    setAutoSchedules(["retrieval"], 7, 30, at(6)); // created before 07:30, server then "off" until 10:00
    expect(await tick(at(10))).toEqual(["run_retrieval"]);
    expect(await tick(at(10, 1))).toEqual([]);
    expect(runAgent).toHaveBeenCalledTimes(1);
    expect(runAgent).toHaveBeenCalledWith({ trigger: "schedule", topic: "retrieval" });
  });

  it("does not run before the scheduled time", async () => {
    runAgent.mockClear();
    setAutoSchedules(["rag"], 7, 30, at(6));
    expect(await tick(at(7, 29))).toEqual([]);
    expect(runAgent).not.toHaveBeenCalled();
  });

  it("choosing a time that already passed today starts tomorrow instead of sweeping immediately", async () => {
    runAgent.mockClear();
    setAutoSchedules(["rag"], 7, 30, at(13));
    expect(await tick(at(13, 1))).toEqual([]);
    expect(runAgent).not.toHaveBeenCalled();
  });

  it("replaces only automatic schedules and keeps hand-made ones", () => {
    fs.mkdirSync(path.join(process.env.KODA_ROOT as string, ".koda"), { recursive: true });
    fs.writeFileSync(path.join(process.env.KODA_ROOT as string, ".koda", "schedules.json"), JSON.stringify([{ id: "sch_mine", topic: "cs.CL", hour: 8, minute: 0, enabled: true, createdAt: "" }]));
    setAutoSchedules(["a", "b"], 7, 30);
    setAutoSchedules(["c"], 9, 0);
    expect(listSchedules().map((s) => s.topic)).toEqual(["cs.CL", "c"]);
    setAutoSchedules([], 9, 0);
    expect(listSchedules().map((s) => s.id)).toEqual(["sch_mine"]);
  });

  it("saving onboarding records authored signals, schedules, settings and audit entries", () => {
    saveOnboarding({ topics: ["Retrieval", "long context"], automation: { mode: "auto", hour: 7, minute: 30 } });
    expect(loadProfile().counts.authored).toBe(2);
    expect(listSchedules().map((s) => s.topic)).toEqual(["retrieval", "long context"]);
    expect(loadSettings().automation).toMatchObject({ mode: "auto", hour: 7, minute: 30 });
    const actions = readAudit().map((e) => e.action);
    expect(actions).toEqual(expect.arrayContaining(["set_interests", "set_automation", "harness_rebuild"]));
    saveOnboarding({ topics: ["retrieval"], automation: { mode: "manual", hour: 7, minute: 30 } });
    expect(loadProfile().counts.authored).toBe(2); // no double counting of an existing interest
    expect(listSchedules()).toEqual([]);
  });
});

describe("folder interests", () => {
  it("rejects drives, system folders and paths outside home or D:", () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "koda-home-"));
    expect(() => validateFolder(path.parse(home).root, home)).toThrow(FolderError);
    expect(() => validateFolder("does-not-exist", home)).toThrow(/doesn't exist/);
    expect(validateFolder(".", home)).toBe(path.resolve(home));
    if (process.platform === "win32") {
      expect(() => validateFolder("C:\\Windows\\System32", home)).toThrow(/System folders/);
      expect(() => validateFolder("C:\\Users", home)).toThrow(/home folder/);
    }
    fs.rmSync(home, { recursive: true, force: true });
  });

  it("extracts topic keywords without noise words", () => {
    const topics = topicsFromText(["retrieval augmented generation final draft", "Retrieval depth notes", "long context retrieval pdf"]);
    expect(topics[0]).toBe("retrieval");
    expect(topics).not.toContain("final");
    expect(topics).not.toContain("notes");
  });
});
