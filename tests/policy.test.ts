import { describe, expect, it } from "vitest";
import { evaluateAction } from "@/lib/safety/policy";
import { engage, reset } from "@/lib/safety/killswitch";
import { useTempRoot } from "./helpers";

describe("evaluateAction", () => {
  useTempRoot();

  it("allows ordinary writes within limits", () => {
    expect(evaluateAction({ action: "write_note", actor: "scribe", target: "x" }).verdict).toBe("ALLOW");
  });

  it("always blocks external side effects", () => {
    for (const action of ["send_email", "post_external", "spend_money"]) expect(evaluateAction({ action, actor: "a", target: "t" }).verdict).toBe("BLOCK");
  });

  it("requires approval for destructive vault actions", () => {
    for (const action of ["delete_note", "overwrite_note", "wipe_vault"]) expect(evaluateAction({ action, actor: "a", target: "t" }).verdict).toBe("REQUIRE_APPROVAL");
  });

  it("quarantines high-risk content and enforces per-run caps", () => {
    expect(evaluateAction({ action: "ingest_paper", actor: "s", target: "t", riskScore: 0.6 }).verdict).toBe("BLOCK");
    expect(evaluateAction({ action: "ingest_paper", actor: "s", target: "t", runIngests: 5 }).verdict).toBe("BLOCK");
    expect(evaluateAction({ action: "llm_call", actor: "s", target: "t", llmCalls: 24 }).verdict).toBe("BLOCK");
  });

  it("blocks writes but not reads while killed", () => {
    engage("test", "test");
    expect(evaluateAction({ action: "write_note", actor: "s", target: "t" }).verdict).toBe("BLOCK");
    expect(evaluateAction({ action: "read", actor: "s", target: "t" }).verdict).toBe("ALLOW");
    reset("test");
    expect(evaluateAction({ action: "write_note", actor: "s", target: "t" }).verdict).toBe("ALLOW");
  });
});
