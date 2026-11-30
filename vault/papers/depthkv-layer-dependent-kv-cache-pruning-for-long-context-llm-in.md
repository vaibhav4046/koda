---
title: "DepthKV: Layer-Dependent KV Cache Pruning for Long-Context LLM Inference"
authors: ["Zahra Dehghanighobadi","Asja Fischer"]
publishedAt: "2026-04-27"
source: "openalex"
tags: ["underrated","long context","topic modeling","natural language processing techniques","advanced neural network applications","preloaded"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2604.24647"
doi: "10.48550/arxiv.2604.24647"
arxivId: null
validFrom: "2026-04-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T14:21:41.534Z"
summary: "Long-context reasoning is a critical capability of large language models (LLMs), enabling applications such as long-document understanding, summarization, and code generation."
---
# DepthKV: Layer-Dependent KV Cache Pruning for Long-Context LLM Inference

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from openalex - https://doi.org/10.48550/arxiv.2604.24647
> Underrated: cited 4× — 4 since 2025; core to today's 'inference' practice

## TL;DR
Long-context reasoning is a critical capability of large language models (LLMs), enabling applications such as long-document understanding, summarization, and code generation.

## Key claims
- Across multiple models and tasks, DepthKV consistently outperforms uniform pruning at the same global pruning ratio, demonstrating more effective utilization of the KV cache budget through layer-dependent allocation.

## Method
We propose DepthKV, a layer-dependent pruning framework that allocates a fixed global KV budget across layers based on their sensitivity, rather than using a uniform allocation.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[kvtuner-sensitivity-aware-layer-wise-mixed-precision-kv-cache-qu]]
- [[compressing-kv-cache-for-long-context-llm-inference-with-inter-l]]
