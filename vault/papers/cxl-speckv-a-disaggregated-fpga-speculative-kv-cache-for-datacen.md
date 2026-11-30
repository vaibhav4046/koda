---
title: "CXL-SpecKV: A Disaggregated FPGA Speculative KV-Cache for Datacenter LLM Serving"
authors: ["Dong Liu","Yanxuan Yu"]
publishedAt: "2026-02-21"
source: "openalex"
tags: ["underrated","memory","parallel computing and optimization techniques","embedded systems design techniques","network packet processing and optimization","preloaded"]
status: "unread"
url: "https://doi.org/10.1145/3748173.3779188"
doi: "10.1145/3748173.3779188"
arxivId: null
validFrom: "2026-02-21"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T14:21:41.370Z"
summary: "Large Language Models (LLMs) have revolutionized natural language processing tasks, but their deployment in datacenter environments faces significant challenges due to the massive memory requirements of key-value (KV) caches."
---
# CXL-SpecKV: A Disaggregated FPGA Speculative KV-Cache for Datacenter LLM Serving

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from openalex - https://doi.org/10.1145/3748173.3779188
> Underrated: cited 14× — 14 since 2025; core to today's 'inference' practice

## TL;DR
Large Language Models (LLMs) have revolutionized natural language processing tasks, but their deployment in datacenter environments faces significant challenges due to the massive memory requirements of key-value (KV) caches.

## Key claims
- Our approach introduces three key innovations: (i) a CXL-based memory disaggregation framework that offloads KV-caches to remote FPGA memory with low latency, (ii) a speculative KV-cache prefetching mechanism that predicts and preloads future tokens' cache entries, and (iii) an FPGA-accelerated KV-cache compression and decompression engine that reduces memory bandwidth requirements by up to 4×.
- When evaluated on state-of-the-art LLM models, CXL-SpecKV achieves up to 3.
- 2× higher throughput compared to GPU-only baselines, while reducing memory costs by 2.

## Method
To address these challenges, we propose CXL-SpecKV, a novel disaggregated KV-cache architecture that leverages Compute Express Link (CXL) interconnects and FPGA accelerators to enable efficient speculative execution and memory disaggregation.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]]
- [[clover-35b-a3b-preview-technical-report]]
