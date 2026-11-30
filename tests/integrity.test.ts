import { describe, expect, it } from "vitest";
import { checkIntegrity, sanitizeUntrusted } from "@/lib/safety/sanitizer";
import { dueConflict, parseAssignment, parseDue, parseDueDates } from "@/lib/assignments/parse";

describe("checkIntegrity", () => {
  it("passes clean prose, valid JSON and a clean CSV", () => {
    expect(checkIntegrity("A normal paragraph about sparse retrieval, with commas, and dates like 2026-12-04.").ok).toBe(true);
    expect(checkIntegrity('{"items": [{"id": "a"}, {"id": "b"}]}').ok).toBe(true);
    expect(checkIntegrity("id,date,amount\nA,2026-11-02,1\nB,2026-11-03,2").ok).toBe(true);
    expect(checkIntegrity("[ci] job: test\nall green").ok).toBe(true); // log line, not JSON
  });

  it("flags truncated JSON, unbalanced brackets and duplicate ids", () => {
    const r = checkIntegrity('{"items": [{"id": "r-1"}, {"id": "r-1", "title": "Cut off');
    expect(r.ok).toBe(false);
    expect(r.problems.join("\n")).toMatch(/malformed or truncated JSON/);
    expect(r.problems.join("\n")).toMatch(/unbalanced brackets/);
    expect(r.problems.join("\n")).toMatch(/duplicate id.*r-1/);
  });

  it("flags mojibake and empty bodies", () => {
    expect(checkIntegrity("Total due �94.20").problems[0]).toMatch(/U\+FFFD/);
    expect(checkIntegrity("  ").problems).toContain("empty or near-empty body");
  });

  it("flags ragged CSV rows, conflicting duplicates, empty keys and impossible dates", () => {
    const csv = 'id,date,amount\nT1,2026-11-02,1\nT2,"2026-11-03,2\nT3,2026-13-07,3\nT1,2026-11-02,9\n,2026-11-05,4';
    const p = checkIntegrity(csv).problems.join("\n");
    expect(p).toMatch(/unbalanced quote/);
    expect(p).toMatch(/duplicate T1 conflicts/);
    expect(p).toMatch(/empty id/);
    expect(p).toMatch(/impossible date 2026-13-07/);
  });

  it("flags an iCalendar event that ends before it starts", () => {
    const ics = "BEGIN:VEVENT\nDTSTART:20270216T100000\nDTEND:20270216T080000\nEND:VEVENT";
    expect(checkIntegrity(ics).problems.join("\n")).toMatch(/ends .* before it starts/);
  });

  it("is reported on every sanitize result", () => {
    expect(sanitizeUntrusted('{"a": 1').integrity.ok).toBe(false);
  });
});

describe("conflicting due dates", () => {
  const posted = new Date(2026, 10, 30); // Monday 30 Nov 2026
  const text = "Essay due Friday the fourth of December.\nCorrection: the portal closes Monday the seventh.\nEssay deadline: 9 December 2026";

  it("collects every distinct due date and refuses to pick one", () => {
    expect(parseDueDates(text, posted)).toEqual(["2026-12-04", "2026-12-07", "2026-12-09"]);
    expect(parseDue(text, posted)).toBeNull();
  });

  it("returns a clarify prompt naming all dates", () => {
    const a = parseAssignment(text, posted, "Essay");
    expect(a.due).toBeNull();
    expect(a.clarify).toBe("Found 3 different due dates: 2026-12-04, 2026-12-07, 2026-12-09; which is right?");
  });

  it("does not clarify when there is one date (repeated or not)", () => {
    expect(dueConflict(["2026-12-04"])).toBeNull();
    expect(parseAssignment("Due 4 Dec.\nReminder: due 4 December.", posted, "x")).toMatchObject({ due: "2026-12-04", clarify: null });
  });
});
