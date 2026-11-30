import { describe, expect, it } from "vitest";
import { engage, reset } from "@/lib/safety/killswitch";
import { startRun } from "@/lib/watch/daemon";
import { useTempRoot } from "./helpers";

describe("startRun", () => {
  useTempRoot();

  it("joins the active run instead of starting a second one", async () => {
    // Engaged switch makes the run halt at its first checkpoint, so no network is touched.
    engage("test", "test");
    const first = startRun({ trigger: "manual" });
    const second = startRun({ trigger: "schedule" });

    expect(first.joined).toBe(false);
    expect(second.joined).toBe(true);
    expect(second.runId).toBe(first.runId);

    const summary = await second.done;
    expect(summary.status).toBe("killed");
    expect(summary.filed).toHaveLength(0);
    reset("test");
  });

  it("starts a fresh run once the previous one has finished", async () => {
    engage("test", "test");
    const first = startRun({ trigger: "manual" });
    await first.done;
    const next = startRun({ trigger: "manual" });
    expect(next.joined).toBe(false);
    expect(next.runId).not.toBe(first.runId);
    await next.done;
    reset("test");
  });
});
