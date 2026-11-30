---
title: "Scaling Context Down for On-Device Tabular Foundation Models"
authors: ["Shuting Luo","Henry Xiao","Luiz Pizzato","Ruth A. Oliver"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["memory","cs.lg","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.36830"
doi: null
arxivId: "2611.36830"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.516Z"
summary: "Tabular foundation models (TFMs) make predictions through in-context learning by conditioning on labelled examples supplied at inference time."
---
# Scaling Context Down for On-Device Tabular Foundation Models

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.36830

## TL;DR
Tabular foundation models (TFMs) make predictions through in-context learning by conditioning on labelled examples supplied at inference time.

## Key claims
- We evaluate three pretrained TFMs (TabPFN v2.
- 6, TabPFN v3, and TabICL v2) on 32 TabArena classification tasks.
- Reducing the context to 128 examples keeps a majority of model-task evaluations within five AUC percentage points of full context, using less than 2% of the full context for the median task.

## Method
Processing this context can strain compute and memory on constrained devices.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[a-quantum-duality-for-grokking-transformers]]
- [[memgpt]]
