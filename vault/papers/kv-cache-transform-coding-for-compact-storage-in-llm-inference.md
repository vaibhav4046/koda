---
title: "KV Cache Transform Coding for Compact Storage in LLM Inference"
authors: ["Konrad Staniszewski","Adrian Łańcucki"]
publishedAt: "2026-04-20"
source: "openalex"
tags: ["underrated","memory","advanced neural network applications","topic modeling","algorithms and data compression","preloaded"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2511.01815"
doi: "10.48550/arxiv.2511.01815"
arxivId: null
validFrom: "2026-04-20"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T14:21:41.524Z"
summary: "Serving large language models (LLMs) at scale necessitates efficient key-value (KV) cache management."
---
# KV Cache Transform Coding for Compact Storage in LLM Inference

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from openalex - https://doi.org/10.48550/arxiv.2511.01815
> Underrated: cited 27× — 27 since 2025; core to today's 'inference' practice

## TL;DR
Serving large language models (LLMs) at scale necessitates efficient key-value (KV) cache management.

## Key claims
- By exploiting redundancies in KV caches, KVTC achieves up to 20$\times$ compression while maintaining reasoning and long-context accuracy, and 40$\times$ or higher for specific use cases.
- We test KVTC with Llama 3, Mistral NeMo, and R1-Qwen 2.
- 5 models across benchmarks including AIME25, GSM8K, LiveCodeBench, LongBench, MATH-500, MMLU, Qasper and RULER.

## Method
We present KVTC, a lightweight transform coder that compresses KV caches for compact on-GPU and off-GPU storage.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]]
- [[clover-35b-a3b-preview-technical-report]]
