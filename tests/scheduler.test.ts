import { describe, expect, it } from "vitest";
import { parseScheduleText } from "@/lib/watch/scheduler";

describe("parseScheduleText", () => {
  it("parses topic and time", () => {
    const r = parseScheduleText("watch cs.AI every morning at 8");
    expect("schedule" in r && r.schedule).toMatchObject({ topic: "cs.AI", hour: 8, minute: 0, enabled: true });
  });

  it("handles pm and minutes", () => {
    const r = parseScheduleText("track papers on retrieval augmented generation daily at 7:30pm");
    expect("schedule" in r && r.schedule).toMatchObject({ topic: "retrieval augmented generation", hour: 19, minute: 30 });
  });

  it("asks to clarify when time or topic is missing", () => {
    expect(parseScheduleText("watch cs.CL every morning")).toHaveProperty("clarify");
    expect(parseScheduleText("every day at 9")).toHaveProperty("clarify");
  });

  it("rejects impossible times", () => {
    expect(parseScheduleText("watch rag at 27")).toHaveProperty("clarify");
  });
});
