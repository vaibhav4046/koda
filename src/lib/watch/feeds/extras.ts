/** Blogs + Hacker News articles + OpenReview submissions for the user's top topics, fetched concurrently. */
import type { Paper } from "../../types";
import type { FeedHealth } from "./cache";
import { searchHn } from "./hn";
import { searchOpenReview } from "./openreview";
import { fetchBlogs } from "./rss";

const PER_QUERY = 8;

export async function fetchWebExtras(topics: string[], signal?: AbortSignal): Promise<{ papers: Paper[]; health: Record<string, FeedHealth> }> {
  // Taste topics are single words ("language"); pairing them keeps HN on technical stories, not any "language" hit.
  const queries = [topics.slice(0, 2), topics.slice(2, 4)].map((pair) => pair.join(" ").trim()).filter((q) => q.includes(" "));
  const [blogs, or, ...hn] = await Promise.all([
    fetchBlogs(signal),
    queries[0] ? searchOpenReview(queries[0], { limit: PER_QUERY, signal }) : Promise.resolve({ papers: [], health: "cached" as const }),
    ...queries.map((q) => searchHn(q, { limit: PER_QUERY, signal })),
  ]);
  const hnHealth: FeedHealth = hn.length === 0 ? "cached" : hn.some((h) => h.health === "live") ? "live" : hn.every((h) => h.health === "failed") ? "failed" : "cached";
  return {
    papers: [...blogs.papers, ...or.papers, ...hn.flatMap((h) => h.papers)],
    health: { blogs: blogs.health, hn: hnHealth, openreview: or.health },
  };
}
