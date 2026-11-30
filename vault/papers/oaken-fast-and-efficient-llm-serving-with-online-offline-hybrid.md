---
title: "Oaken: Fast and Efficient LLM Serving with Online-Offline Hybrid KV Cache Quantization"
authors: ["Minsu Kim","Seongmin Hong","Ryeowook Ko","Soongyu Choi","Hunjong Lee","Junsoo Kim","Joo-Young Kim","Jongse Park"]
publishedAt: "2025-06-20"
source: "openalex"
tags: ["underrated","memory","parallel computing and optimization techniques","advanced neural network applications","low-power high-performance vlsi design","preloaded"]
status: "unread"
url: "https://doi.org/10.1145/3695053.3731019"
doi: "10.1145/3695053.3731019"
arxivId: null
validFrom: "2025-06-20"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T14:21:41.538Z"
summary: "Modern Large Language Model (LLM) serving system batches multiple requests to achieve high throughput, while batching attention operations is challenging, rendering memory bandwidth a critical bottleneck."
---
# Oaken: Fast and Efficient LLM Serving with Online-Offline Hybrid KV Cache Quantization

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from openalex - https://doi.org/10.1145/3695053.3731019
> Underrated: cited 47× — 46 since 2025; core to today's 'inference' practice

## TL;DR
Modern Large Language Model (LLM) serving system batches multiple requests to achieve high throughput, while batching attention operations is challenging, rendering memory bandwidth a critical bottleneck.

## Key claims
- Modern Large Language Model (LLM) serving system batches multiple requests to achieve high throughput, while batching attention operations is challenging, rendering memory bandwidth a critical bottleneck.
- , INT4) for most values, selectively using higher bitwidth (e.
- , FP16) for outlier values.

## Method
Today, to mitigate this issue, the community relies on high-end GPUs with multiple high-bandwidth memory (HBM) channels.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[cxl-speckv-a-disaggregated-fpga-speculative-kv-cache-for-datacen]]
- [[kv-cache-transform-coding-for-compact-storage-in-llm-inference]]
