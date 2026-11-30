---
title: "Mixture-of-Loops Transformer"
authors: ["Lianghui Zhu","Shijie Wang","Xinggang Wang","Jinze Bai","Bo Wang","Xiang Bai"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["memory","looped transformers","mixture-of-loops transformer (molt)","mixture-of-loops attention (mola)","keys and values (kv) memory","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34923"
doi: null
arxivId: "2611.34923"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.415Z"
summary: "Looped Transformers boost expressivity by reusing shared layers across loops, yet at the cost of efficiency."
---
# Mixture-of-Loops Transformer

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34923

## TL;DR
Looped Transformers boost expressivity by reusing shared layers across loops, yet at the cost of efficiency.

## Key claims
- In 400B-token pretraining, U-MoLT outperforms OLMo3 across 700M/1.
- 5B dense and 3B MoE models, achieving 1.
- 7x validation cross-entropy (CE) token efficiency at 700M while improving 3B MoE 10-domain perplexity by 0.

## Method
We introduce Mixture-of-Loops Transformer (MoLT), whose Mixture-of-Loops Attention (MoLA) uses keys and values (KV) as memory for selective reuse across depths and loops.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[memgpt]]
- [[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]]
