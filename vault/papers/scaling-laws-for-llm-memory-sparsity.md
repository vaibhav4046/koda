---
title: "Scaling Laws for LLM Memory Sparsity"
authors: ["Maciej Stefaniak","Romain Lepert","Mart Van Baalen","Rob Hesselink","Paul N. Whatmough","Babak Ehteshami Bejnordi"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["memory","cs.lg","cs.cl","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37471"
doi: null
arxivId: "2611.37471"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.577Z"
summary: "Sparse memory architectures offer a route to expanding language-model capacity while accessing only a small fraction of parameters per token."
---
# Scaling Laws for LLM Memory Sparsity

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37471

## TL;DR
Sparse memory architectures offer a route to expanding language-model capacity while accessing only a small fraction of parameters per token.

## Key claims
- We introduce scaling laws for Product Key Memory (PKM) that capture how active parameters, memory capacity, and training tokens jointly determine loss, using 421 measured training endpoints from 44 configurations spanning dense Transformers, PKM, token-indexed memory (STEM), and MoE, with total parameter capacities reaching 21.
- 9B and training budgets reaching 128B tokens.
- The fitted laws reveal distinct regions of architectural advantage: PKM achieves the lowest predicted loss when capacity is abundant relative to compute, MoE is preferred in an intermediate regime, and dense Transformers become preferable when compute is abundant relative to capacity.

## Method
We introduce scaling laws for Product Key Memory (PKM) that capture how active parameters, memory capacity, and training tokens jointly determine loss, using 421 measured training endpoints from 44 configurations spanning dense Transformers, PKM, token-indexed memory (STEM), and MoE, with total parameter capacities reaching 21.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[state-space-attention-learning-context-dependent-memory-retentio]]
- [[scaling-context-down-for-on-device-tabular-foundation-models]]
