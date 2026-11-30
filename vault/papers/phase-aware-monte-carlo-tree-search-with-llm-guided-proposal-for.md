---
title: "Phase-Aware Monte Carlo Tree Search with LLM-Guided Proposal for Multi-Objective Physical Design Tuning"
authors: ["Jongho Yoon","Jeonghyun Choi","Jaemin Seo","Seokhyeong Kang"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["long context","cs.ar","cs.lg","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37032"
doi: null
arxivId: "2611.37032"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.841Z"
summary: "Physical design tuning must search a large parameter space under a limited budget of expensive full-flow executions."
---
# Phase-Aware Monte Carlo Tree Search with LLM-Guided Proposal for Multi-Objective Physical Design Tuning

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37032

## TL;DR
Physical design tuning must search a large parameter space under a limited budget of expensive full-flow executions.

## Key claims
- A surrogate screening policy predicts which candidates are worth executing, and an archive-aware tree policy allocates the evaluation budget to candidates expected to improve the Pareto front.
- Under the same budget, PILOT-Agent recovers clean-feasible Pareto fronts more accurately than Bayesian optimization and LLM-agent baselines, cutting hypervolume and coverage error by 31% and 52% over the strongest baselines.
- PILOT-Agent also consistently finds design points improving one PPA objective without degrading the others.

## Method
We present PILOT-Agent, a phase-aware framework that formulates this problem as Monte Carlo Tree Search over configuration prefixes aligned with the ordered stages of the design flow.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[a-quantum-duality-for-grokking-transformers]]
- [[state-space-attention-learning-context-dependent-memory-retentio]]
