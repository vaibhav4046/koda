---
title: "RoDeL: Role-Decoupled Learning for Context Distillation"
authors: ["Ruiyi Yan","Zhuoyuan Mao","Yugo Murawaki","Yiwen Guo"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["memory","cs.cl","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37263"
doi: null
arxivId: "2611.37263"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.830Z"
summary: "Context distillation converts the token memory of large language models (LLMs), such as a document in the context, into parametric memory stored in model parameters."
---
# RoDeL: Role-Decoupled Learning for Context Distillation

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37263

## TL;DR
Context distillation converts the token memory of large language models (LLMs), such as a document in the context, into parametric memory stored in model parameters.

## Key claims
- With Qwen3.
- 5-4B and only 270 training documents, RoDeL-Seq or RoDeL-Sim performs best on each of two in-domain and eight out-of-domain datasets.
- On average, RoDeL-Seq leads the best baseline by 3.

## Method
We propose RoDeL (Role-Decoupled Learning), which trains the teacher and the student as two separate adapters on a frozen base model so that the two roles co-evolve.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[scaling-laws-for-llm-memory-sparsity]]
- [[multi-scale-selective-state-space-memory-for-temporal-knowledge]]
