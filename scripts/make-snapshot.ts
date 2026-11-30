/** Regenerates src/lib/watch/snapshot.json (offline fallback) from live sources. */
import { writeFileSync } from "node:fs";
import { fetchCandidates } from "../src/lib/watch/sources";

const SNAPSHOT_SIZE = 20;
const OUT = "src/lib/watch/snapshot.json";

const { papers, health } = await fetchCandidates({ topic: "cs.AI", limit: 15 });
if (health.snapshot) throw new Error("all live sources failed; refusing to overwrite snapshot");

// Prefer a mix: HF items carry thumbnails + upvotes, arXiv/OpenAlex add breadth.
const bySource = (s: string) => papers.filter((p) => p.source === s);
const picked = [...bySource("huggingface").slice(0, 10), ...bySource("arxiv").slice(0, 6), ...bySource("openalex").slice(0, 4)];
const fill = papers.filter((p) => !picked.includes(p));
const final = [...picked, ...fill].slice(0, SNAPSHOT_SIZE);

writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), papers: final }, null, 2) + "\n");
process.stdout.write(`snapshot: ${final.length} papers ${JSON.stringify(health)}\n`);
