---
title: "Shared KV Heads, Sliding Windows, and Vocabulary Size: Measured Memory and Retrieval Trade-offs in LLaMA 7B, Mistral 7B, and Qwen2.5-7B"
authors: ["Kapardhi Kannekanti","Durvankur Chavan","B Tarun Sandilya"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["memory","cs.cl","cs.lg","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37273"
doi: null
arxivId: "2611.37273"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.816Z"
summary: "Three widely used 7B-class language models, original LLaMA 7B, Mistral 7B v0."
---
# Shared KV Heads, Sliding Windows, and Vocabulary Size: Measured Memory and Retrieval Trade-offs in LLaMA 7B, Mistral 7B, and Qwen2.5-7B

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37273

## TL;DR
Three widely used 7B-class language models, original LLaMA 7B, Mistral 7B v0.

## Key claims
- Three widely used 7B-class language models, original LLaMA 7B, Mistral 7B v0.
- 1, and Qwen2.
- 5-7B, differ in three design choices that decide what fits on a small GPU: how many key-value (KV) heads the attention layers keep (32, 8, and 4), whether attention is limited to a sliding window (4,096 tokens in Mistral), and how large the vocabulary is (32,000 versus 151,643 tokens).

## Method
1, and Qwen2.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[scaling-laws-for-llm-memory-sparsity]]
- [[memrsi-learning-self-improving-memory-agents-via-recursive-polic]]
