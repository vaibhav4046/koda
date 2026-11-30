import { describe, expect, it } from "vitest";
import { applySignal, emptyProfile, examination } from "@/lib/context/cognition";
import { rankPapers } from "@/lib/watch/recommender";
import { paper } from "./helpers";

const feed = [
  paper("p1", "Dense retrieval for open-domain question answering", ["retrieval"], "dense retrieval passages question answering recall"),
  paper("p2", "Sparse retrieval with learned term weights", ["retrieval"], "sparse retrieval term weights recall bm25"),
  paper("p3", "Diffusion models for image synthesis", ["diffusion"], "diffusion image synthesis denoising generative"),
  paper("p4", "Video diffusion with temporal attention", ["diffusion"], "diffusion video temporal attention generative"),
  paper("p5", "Robot grasping with tactile sensing", ["robotics"], "robot grasping tactile sensing manipulation"),
];
const rank = (profile = emptyProfile()) => rankPapers(feed, profile, [], { k: 5 });
const scoreOf = (profile: ReturnType<typeof emptyProfile>, id: string) => rank(profile).papers.find((p) => p.id === id)?.matchScore ?? 0;

describe("recommender", () => {
  it("promotes papers similar to a like", () => {
    const liked = applySignal(emptyProfile(), feed[2], "like");
    expect(scoreOf(liked, "p4")).toBeGreaterThan(scoreOf(liked, "p1"));
  });

  it("dislike demotes same-topic papers", () => {
    const base = applySignal(emptyProfile(), paper("x", "Retrieval and diffusion", ["retrieval", "diffusion"], "retrieval diffusion"), "like");
    const after = applySignal(base, feed[2], "dislike");
    expect(scoreOf(after, "p4")).toBeLessThan(scoreOf(base, "p4"));
  });

  it("a skip at position 20 penalises less than a skip at position 0", () => {
    expect(examination(20)).toBeLessThan(examination(0));
    const top = applySignal(emptyProfile(), feed[0], "skip", 0).taste;
    const low = applySignal(emptyProfile(), feed[0], "skip", 20).taste;
    expect(Math.abs(low.retrieval ?? 0)).toBeLessThan(Math.abs(top.retrieval ?? 0));
  });

  it("reports monotonic funnel counts, retriever labels and a score breakdown", () => {
    const { funnel, papers } = rank();
    expect(funnel.sourced).toBeGreaterThanOrEqual(funnel.firstPass);
    expect(funnel.firstPass).toBeGreaterThanOrEqual(funnel.ranked);
    expect(funnel.ranked).toBeGreaterThanOrEqual(funnel.shown);
    expect(papers[0].breakdown).toHaveProperty("affinity");
    expect(papers[0].retriever?.length).toBeGreaterThan(0);
  });

  it("drops disliked papers from the feed", () => {
    const ids = rank(applySignal(emptyProfile(), feed[4], "dislike")).papers.map((p) => p.id);
    expect(ids).not.toContain("p5");
  });
});
