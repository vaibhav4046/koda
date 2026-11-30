---
title: "KVTuner: Sensitivity-Aware Layer-Wise Mixed-Precision KV Cache Quantization for Efficient and Nearly Lossless LLM Inference"
authors: ["Xing Li","Xing, Zeyu","Yiming Li","Linping Qu","Hui‐Ling Zhen","Wulong Liu","Yiwu Yao","Sinno Jialin Pan","Mingxuan Yuan"]
publishedAt: "2025-10-06"
source: "openalex"
tags: ["underrated","long context","advanced neural network applications","topic modeling","natural language processing techniques","preloaded"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2502.04420"
doi: "10.48550/arxiv.2502.04420"
arxivId: null
validFrom: "2025-10-06"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T14:21:41.527Z"
summary: "KV cache quantization can improve Large Language Models (LLMs) inference throughput and latency in long contexts and large batch-size scenarios while preserving LLMs effectiveness."
---
# KVTuner: Sensitivity-Aware Layer-Wise Mixed-Precision KV Cache Quantization for Efficient and Nearly Lossless LLM Inference

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from openalex - https://doi.org/10.48550/arxiv.2502.04420
> Underrated: cited 65× — 65 since 2025; core to today's 'inference' practice

## TL;DR
KV cache quantization can improve Large Language Models (LLMs) inference throughput and latency in long contexts and large batch-size scenarios while preserving LLMs effectiveness.

## Key claims
- KV cache quantization can improve Large Language Models (LLMs) inference throughput and latency in long contexts and large batch-size scenarios while preserving LLMs effectiveness.
- Experimental results show that we can achieve nearly lossless 3.
- 25-bit mixed precision KV cache quantization for LLMs like Llama-3.

## Method
However, current methods have three unsolved issues: overlooking layer-wise sensitivity to KV cache quantization, high overhead of online fine-grained decision-making, and low flexibility to different LLMs and constraints.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]
- [[measuring-and-charging-for-retained-context-in-long-context-llm]]
