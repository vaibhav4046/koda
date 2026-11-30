---
title: "MemTab: An Efficient Memory Chunking and Indexing Method Based on Position-Space Combinatorial Optimization"
authors: ["Rui Ding","Yuren Mao","Yunjun Gao"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["memory","cs.ai","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37442"
doi: null
arxivId: "2611.37442"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.554Z"
summary: "Long-term memory lets autonomous agents sustain coherent interactions across extended horizons, yet most existing methods cut the stream at a fixed token threshold and then rewrite the chunks into summaries, graphs, or trees."
---
# MemTab: An Efficient Memory Chunking and Indexing Method Based on Position-Space Combinatorial Optimization

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37442

## TL;DR
Long-term memory lets autonomous agents sustain coherent interactions across extended horizons, yet most existing methods cut the stream at a fixed token threshold and then rewrite the chunks into summaries, graphs, or trees.

## Key claims
- Then, we formulate its construction as a combinatorial optimization problem, and propose MemTab, a 154M dual-pointer network that chunks a memory and builds an index for each chunk without any LLM call.
- On LoCoMo and LongMemEval-S, MemTab reaches 73.
- 83% and 84.

## Method
To address both, we introduce Memory Tabs, which segments a long memory by semantics, pairs each chunk with a concise retrieval cue, and leaves the source text unmodified.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[recall-or-recheck-evaluating-memory-augmented-agents-in-evolving]]
- [[a-quantum-duality-for-grokking-transformers]]
