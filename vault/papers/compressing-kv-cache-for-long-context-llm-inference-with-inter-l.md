---
title: "Compressing Kv Cache for Long-Context LLM Inference with Inter-Layer Attention Similarity"
authors: ["Da Ma","Lu Chen","Situo Zhang","Yuxun Miao","Su Zhu","Zhi Chen","Hongshen Xu","Hanqi Li","Shuai Fan","Lei Pan","Kai Yu"]
publishedAt: "2026-04-21"
source: "openalex"
tags: ["underrated","long context","topic modeling","natural language processing techniques","advanced neural network applications","preloaded"]
status: "unread"
url: "https://doi.org/10.1109/icassp55912.2026.11464826"
doi: "10.1109/icassp55912.2026.11464826"
arxivId: null
validFrom: "2026-04-21"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T14:21:41.529Z"
summary: "The rapid expansion of context windows in Large Language Models (LLMs) enables complex long-document tasks, but dramatically increases inference memory usage due to linear KV cache growth."
---
# Compressing Kv Cache for Long-Context LLM Inference with Inter-Layer Attention Similarity

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from openalex - https://doi.org/10.1109/icassp55912.2026.11464826
> Underrated: cited 15× — 15 since 2025; core to today's 'inference' practice

## TL;DR
The rapid expansion of context windows in Large Language Models (LLMs) enables complex long-document tasks, but dramatically increases inference memory usage due to linear KV cache growth.

## Key claims
- Our approach is based on two key observations: (1) tokens at the beginning and end of the context are most critical for next-token prediction, and (2) attention scores for distant tokens are highly redundant across layers.
- Experiments on real-world long-context benchmarks show that POD reduces KV cache memory by up to 35% without sacrificing performance.

## Method
We propose POD (Proximal tokens over Distant tokens), a novel framework that allocates memory based on token importance: proximal tokens are fully preserved, while distant tokens are retained in a compact, shared form rather than discarded.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[kvtuner-sensitivity-aware-layer-wise-mixed-precision-kv-cache-qu]]
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]
