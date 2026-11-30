import { describe, expect, it } from "vitest";
import { freshState, localDate, pickStack, progress, restore, review, type StackItem } from "@/lib/feed/dailyStack";
import { clip, pageEstimate, readBadge, spark, SPARK_MAX, stripMarkdown } from "@/lib/feed/spark";

const item = (id: string, origin: StackItem["origin"] = "ranked"): StackItem => ({ id, title: `Paper ${id}`, abstract: "word ".repeat(200), tags: [], url: "", origin });
const ranked = Array.from({ length: 12 }, (_, i) => item(`r${i}`));

describe("daily stack", () => {
  it("puts sweep items first and fills to 6 from ranked items", () => {
    const s = pickStack([item("s1", "sweep"), item("s2", "sweep")], ranked);
    expect(s.map((i) => i.id)).toEqual(["s1", "s2", "r0", "r1", "r2", "r3"]);
  });

  it("caps at 8 even when the sweep filed more", () => {
    expect(pickStack(Array.from({ length: 11 }, (_, i) => item(`s${i}`, "sweep")), ranked)).toHaveLength(8);
  });

  it("tracks progress and flips to caught-up once every item is reviewed", () => {
    let st = { ...freshState("2026-11-30"), items: pickStack([], ranked) };
    expect(progress(st)).toMatchObject({ reviewed: 0, total: 6, isDone: false });
    st = review(st, "r0", "like", "paper-r0");
    st = review(st, "r1", "dislike");
    st = review(st, "r1", "seen");
    expect(progress(st)).toMatchObject({ reviewed: 2, total: 6, isDone: false });
    expect(st.likedSlugs).toEqual(["paper-r0"]);
    for (const id of ["r2", "r3", "r4", "r5"]) st = review(st, id, "seen");
    const p = progress(st);
    expect(p.isDone).toBe(true);
    expect(p.pagesSkipped).toBe(6 * pageEstimate("word ".repeat(200)).pages);
    expect(st.likedTodayIds).toEqual(["r0"]);
  });

  it("resets on local-date rollover and on garbage", () => {
    const st = review({ ...freshState("2026-11-29"), items: [item("a")] }, "a", "like", "a");
    expect(restore(JSON.parse(JSON.stringify(st)), "2026-11-29").likedSlugs).toEqual(["a"]);
    expect(restore(st, "2026-11-30")).toEqual(freshState("2026-11-30"));
    expect(restore("nope", "2026-11-30")).toEqual(freshState("2026-11-30"));
    expect(localDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("spark", () => {
  const abstract = "Large language models are costly to serve. We introduce PagedKV, a cache layout that cuts memory waste. It is 2.4x faster than vLLM on long prompts (see Table 3).";

  it("picks the highest-signal sentence", () => {
    expect(spark(abstract)).toBe("It is 2.4x faster than vLLM on long prompts (see Table 3)");
  });

  it("caps at 110 chars on a word boundary with no dangling bracket", () => {
    const long = "We show that a tiny draft model (trained with distillation on the target model's own outputs across many tasks and domains) speeds decoding 3x.";
    const s = spark(long);
    expect(s.length).toBeLessThanOrEqual(SPARK_MAX);
    expect(s.endsWith("…")).toBe(true);
    expect(s).not.toMatch(/\([^)]*$/);
    expect(clip("x ".repeat(80)).length).toBeLessThanOrEqual(SPARK_MAX);
  });

  it("strips markdown and wikilinks", () => {
    expect(stripMarkdown("**Bold** claim with [[kv-cache|KV cache]] and [link](https://x.y) `code`")).toBe("Bold claim with KV cache and link code");
    expect(spark("## Key claim\n- **We find** that [[memgpt]] improves recall by 12% on long chats.")).toBe("We find that memgpt improves recall by 12% on long chats");
  });

  it("labels estimated pages with ~ and short items as a 20s read", () => {
    expect(readBadge("word ".repeat(200))).toBe("~16p distilled");
    expect(readBadge("short note")).toBe("20s read");
    expect(readBadge("short", 12)).toBe("12p distilled");
  });
});
