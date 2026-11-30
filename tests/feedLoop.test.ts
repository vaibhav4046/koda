import { describe, expect, it } from "vitest";
import { addSeen, likedLastWeek, progressLine, record, restoreActivity, sinceLabel, streak, unseen, type Activity } from "@/lib/feed/loop";
import { findConnection, insertSurprises, nextGap, surprisePool, type NoteRef } from "@/lib/feed/surprise";

const note = (slug: string, tags: string[], links: string[] = []): NoteRef => ({ slug, title: slug, tags, links });
const day = (cards: number) => ({ cards, saved: 0, liked: [] });

describe("seen-set", () => {
  it("dedupes, keeps newest last, and caps at the limit", () => {
    expect(addSeen(["a", "b"], ["b", "c", "c"])).toEqual(["a", "b", "c"]);
    const big = addSeen(Array.from({ length: 2000 }, (_, i) => `x${i}`), ["new"]);
    expect(big).toHaveLength(2000);
    expect(big[0]).toBe("x1");
    expect(big.at(-1)).toBe("new");
  });

  it("new-since never re-shows seen items and dedupes", () => {
    const items = [{ id: "1" }, { id: "2" }, { id: "2" }, { id: "3" }];
    expect(unseen(items, new Set(["1"])).map((i) => i.id)).toEqual(["2", "3"]);
    expect(unseen(items, new Set(["1", "2", "3"]))).toEqual([]);
  });

  it("labels the last visit relative to now", () => {
    const now = new Date(2026, 10, 30, 15, 0);
    expect(sinceLabel(new Date(2026, 10, 30, 8, 0).toISOString(), now)).toBe("this morning");
    expect(sinceLabel(new Date(2026, 10, 30, 13, 0).toISOString(), now)).toBe("this afternoon");
    expect(sinceLabel(new Date(2026, 10, 29, 22, 0).toISOString(), now)).toBe("yesterday");
    expect(sinceLabel(null, now)).toBe("your last visit");
    expect(sinceLabel("garbage", now)).toBe("your last visit");
  });
});

describe("streak across day boundaries", () => {
  it("counts consecutive active days, including across a month boundary", () => {
    const log: Activity = { "2026-11-29": day(2), "2026-11-30": day(1), "2026-12-01": day(4) };
    expect(streak(log, "2026-12-01")).toBe(3);
  });

  it("is gentle: no activity yet today keeps yesterday's streak; a missed day breaks it", () => {
    const log: Activity = { "2026-11-28": day(1), "2026-11-29": day(1) };
    expect(streak(log, "2026-11-30")).toBe(2);
    expect(streak(log, "2026-12-01")).toBe(0);
  });

  it("records events immutably and builds the header line", () => {
    const base: Activity = {};
    let log = record(base, { kind: "card" }, "2026-11-30");
    log = record(log, { kind: "save" }, "2026-11-30");
    log = record(log, { kind: "card" }, "2026-11-30");
    expect(base).toEqual({});
    expect(progressLine(log, "2026-11-30")).toBe("1-day learning streak · 2 cards today · 1 saved");
    expect(restoreActivity(JSON.parse(JSON.stringify(log)))).toEqual(log);
    expect(restoreActivity("nope")).toEqual({});
  });

  it("recall draws only from likes 1–8 days back", () => {
    const like = (id: string) => ({ cards: 1, saved: 0, liked: [{ id, title: id, spark: "s" }] });
    const log: Activity = { "2026-11-30": like("today"), "2026-11-25": like("week"), "2026-11-10": like("old") };
    expect(likedLastWeek(log, "2026-11-30").map((l) => l.id)).toEqual(["week"]);
  });
});

describe("surprise cards", () => {
  const paper = { id: "p1", title: "P", tags: ["agents", "rag"] };

  it("connection requires a real shared tag with two distinct notes", () => {
    expect(findConnection(paper, [note("a", ["vision"]), note("b", ["audio"])])).toBeNull();
    expect(findConnection(paper, [note("a", ["agents"])])).toBeNull();
    expect(findConnection({ ...paper, tags: [] }, [note("a", []), note("b", [])])).toBeNull();
    const c = findConnection(paper, [note("a", ["Agents"]), note("x", ["vision"]), note("b", ["rag"])]);
    expect(c?.kind === "connection" && [c.a.slug, c.b.slug, ...c.via]).toEqual(["a", "b", "agents", "rag"]);
  });

  it("does not count a broad arXiv category as a shared link", () => {
    const p = { id: "p2", title: "Q", tags: ["cs.AI"] };
    expect(findConnection(p, [note("a", ["cs.AI"]), note("b", ["cs.ai"])])).toBeNull();
  });

  it("skips pairs already wikilinked to each other", () => {
    expect(findConnection(paper, [note("a", ["agents"], ["b"]), note("b", ["rag"])])).toBeNull();
  });

  it("pool contains only backed surprises", () => {
    const pool = surprisePool({ gems: [], fresh: [paper], notes: [note("a", ["vision"])], liked: [] });
    expect(pool).toEqual([]);
  });

  it("inserts one surprise every 5–7 items and never repeats or trails", () => {
    expect(nextGap(() => 0)).toBe(5);
    expect(nextGap(() => 0.999)).toBe(7);
    const items = Array.from({ length: 20 }, (_, i) => i);
    const out = insertSurprises(items, ["s1", "s2", "s3", "s4"], () => 0);
    const at = out.flatMap((x, i) => (typeof x === "string" ? [i] : []));
    expect(at).toEqual([5, 11, 17]);
    expect(new Set(out.filter((x) => typeof x === "string")).size).toBe(3);
    const seven = insertSurprises(items, ["s1", "s2"], () => 0.999);
    expect(seven.indexOf(seven.find((x) => typeof x === "string") ?? "")).toBe(7);
    expect(insertSurprises([1, 2, 3, 4, 5], ["s"], () => 0)).toEqual([1, 2, 3, 4, 5]);
    expect(insertSurprises(items, [], () => 0)).toEqual(items);
  });
});
