/**
 * `npm run bench`: synthetic ~120k-chunk corpus through the real funnel. Measures stage pruning,
 * the fixed token ceiling and latency. Writes traces/context-bench.json. Numbers are whatever this machine measures.
 */
import { p, writeJson } from "../src/lib/fsio";
import { runFunnel, type FunnelDoc } from "../src/lib/context/funnel";
import { indexDocs } from "../src/lib/context/indexCache";

const DOCS = Number(process.env.KODA_BENCH_DOCS ?? 10_000);
const WORDS_PER_DOC = 1_200; // plus number phrases: ~12 chunks of 120 words per doc -> ~120k chunks
const TOPICS = 200;
const QUERIES = 12;

// Deterministic PRNG so every run benchmarks the same corpus.
let seed = 42;
const rand = () => ((seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648) / 2_147_483_648);
const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)];

const common = "model data results method training evaluation baseline performance analysis approach framework task".split(" ");
const topicWords = Array.from({ length: TOPICS }, (_, t) => [`topic${t}`, `concept${t}a`, `concept${t}b`, `metric${t}`]);

function makeDoc(i: number): FunnelDoc {
  const t = i % TOPICS;
  const words: string[] = [];
  for (let w = 0; w < WORDS_PER_DOC; w++) {
    words.push(rand() < 0.25 ? pick(topicWords[t]) : pick(common));
    if (w % 15 === 14) words.push(`reaching ${Math.floor(rand() * 100)}%.`);
  }
  return {
    slug: `doc-${i}`, title: `Study ${i} on topic${t} concept${t}a`, tags: [`topic${t}`], text: words.join(" "),
    validUntil: i % 17 === 0 ? "2024-01-01" : null, links: [`doc-${(i + TOPICS) % DOCS}`],
  };
}

const t0 = performance.now();
const corpus = Array.from({ length: DOCS }, (_, i) => makeDoc(i));
const buildMs = performance.now() - t0;
// One-time cold index build (indexCache.ts), reported separately so query latency is the warm path.
const t1 = performance.now();
indexDocs(corpus);
const indexBuildMs = performance.now() - t1;

const budgets = [1000, 2500, 4000];
const runs = budgets.flatMap((budget) =>
  Array.from({ length: QUERIES }, (_, q) => {
    const t = (q * 37) % TOPICS;
    return { budget, ...runFunnel(`topic${t} concept${t}a metric${t} results`, corpus, { budget }).telemetry };
  }),
);

const pct = (xs: number[], q: number) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))];
const summary = budgets.map((budget) => {
  const rs = runs.filter((r) => r.budget === budget);
  const lat = rs.map((r) => r.latencyMs);
  return {
    budget,
    maxPackedTokens: Math.max(...rs.map((r) => r.packedTokens)),
    ceilingHeld: rs.every((r) => r.packedTokens <= budget),
    medianLatencyMs: pct(lat, 0.5),
    p95LatencyMs: pct(lat, 0.95),
    meanRecoverability: Number((rs.reduce((s, r) => s + r.recoverability, 0) / rs.length).toFixed(3)),
  };
});

const sample = runs.find((r) => r.budget === 2500);
const result = {
  generatedAt: new Date().toISOString(),
  corpus: { docs: DOCS, chunks: sample?.totalChunks, rawTokensValid: sample?.rawTokens, buildMs: Math.round(buildMs), indexBuildMs: Math.round(indexBuildMs) },
  stagePruning: sample && { totalChunks: sample.totalChunks, stage1KeptDocs: sample.stage1Kept, stage2Chunks: sample.stage2Kept, packedChunks: sample.stage3Chunks, expiredPruned: sample.expiredPruned, compressionPct: sample.compressionPct },
  budgets: summary,
  note: "Synthetic corpus, single process, approx tokens = chars/4. Latency is per query on the warm cached index; the one-time cold index build is corpus.indexBuildMs. Changed docs re-index incrementally.",
};
writeJson(p("traces", "context-bench.json"), result);
process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
