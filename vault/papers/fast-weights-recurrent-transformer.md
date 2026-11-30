---
title: "Fast Weights Recurrent Transformer"
authors: ["Ivan Anokhin","Daria Yasafova","Tianyu Zhao","Irina Rish","Sebastian Risi"]
publishedAt: "2026-11-26"
source: "arxiv"
tags: ["memory","cs.lg","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.36210"
doi: null
arxivId: "2611.36210"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.636Z"
summary: "The key--value (KV) cache of softmax attention can be viewed as a nonlinear fast-weight network, yet standard sliding-window caching updates it through first-in-first-out (FIFO) replacement."
---
# Fast Weights Recurrent Transformer

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.36210

## TL;DR
The key--value (KV) cache of softmax attention can be viewed as a nonlinear fast-weight network, yet standard sliding-window caching updates it through first-in-first-out (FIFO) replacement.

## Key claims
- On FineWeb, learned refinement reduces validation loss significantly relative to FIFO-based recurrent Transformers at tested memory sizes up to 128 entries.

## Method
By dropping the requirement for sequence-parallel training, we build on recurrent Transformers and replace FIFO updates with sparse, content-dependent gated refinement of a fixed-size KV memory.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[scaling-context-down-for-on-device-tabular-foundation-models]]
- [[scaling-laws-for-llm-memory-sparsity]]
