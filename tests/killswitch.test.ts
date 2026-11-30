import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { KillSwitchError, assertNotKilled, engage, isKilled, registerJob, releaseJob, reset } from "@/lib/safety/killswitch";
import { paths } from "@/lib/fsio";
import { useTempRoot } from "./helpers";

describe("kill switch", () => {
  useTempRoot();

  it("aborts registered jobs and persists a sentinel file", () => {
    const signal = registerJob("job-1");
    engage("operator test", "test");
    expect(signal.aborted).toBe(true);
    expect(signal.reason).toBeInstanceOf(KillSwitchError);
    expect(fs.existsSync(paths.kill())).toBe(true);
    expect(() => assertNotKilled()).toThrow(KillSwitchError);
    reset("test");
    expect(isKilled()).toBe(false);
  });

  it("aborts jobs when another process writes the sentinel (250ms poll)", async () => {
    const signal = registerJob("job-2");
    fs.writeFileSync(paths.kill(), JSON.stringify({ reason: "other process", actor: "cli", at: "" }));
    await new Promise((r) => setTimeout(r, 600));
    expect(signal.aborted).toBe(true);
    releaseJob("job-2");
  });
});
