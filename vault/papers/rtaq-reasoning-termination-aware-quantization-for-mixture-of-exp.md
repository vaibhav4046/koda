---
title: "RTAQ: Reasoning Termination Aware Quantization for Mixture of Experts Architectures"
authors: ["Minjae Choi","Seung-gyeom Kim","Sukmin Yun","Insu Han"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["reasoning","cs.lg","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37751"
doi: null
arxivId: "2611.37751"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.619Z"
summary: "Extreme low-bit post-training quantization is key to serving large-scale mixture-of-experts (MoE) language models, yet reasoning models quantized to around two bits often collapse on long-horizon reasoning tasks."
---
# RTAQ: Reasoning Termination Aware Quantization for Mixture of Experts Architectures

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37751

## TL;DR
Extreme low-bit post-training quantization is key to serving large-scale mixture-of-experts (MoE) language models, yet reasoning models quantized to around two bits often collapse on long-horizon reasoning tasks.

## Key claims
- When a near-2-bit reasoning model emits the end-of-thinking token (\texttt{</think>}), it almost always completes its answer, and for most methods the accuracy of such responses stays close to full precision; a large share of the remaining errors (up to 47\% for GPTQ) come from reasoning traces that never close.
- We trace this termination decision to a small subset of routed experts (approximately 2\% of all routed experts) that are consistently selected at the end-of-thinking position but are largely overlooked by standard sensitivity metrics.
- Building on this finding, we propose RTAQ (Reasoning-Termination-Aware Quantization), a weight-only quantization pipeline with three stages: (1) constructing a bank of activation-weighted, DP-optimal scalar codebooks for every expert and bit-width; (2) performing termination-aware bit allocation, which fixes termination experts at higher precision within the bit budget and assigns the remaining bits through knapsack optimization; and (3) applying grid-preserving recalibration, which reassigns codes using GPTQ-style error compensation and rescales expert outputs in under one second per expert.

## Method
Building on this finding, we propose RTAQ (Reasoning-Termination-Aware Quantization), a weight-only quantization pipeline with three stages: (1) constructing a bank of activation-weighted, DP-optimal scalar codebooks for every expert and bit-width; (2) performing termination-aware bit allocation, which fixes termination experts at higher precision within the bit budget and assigns the remaining bits through knapsack optimization; and (3) applying grid-preserving recalibration, which reassigns codes using GPTQ-style error compensation and rescales expert outputs in under one second per expert.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[a-quantum-duality-for-grokking-transformers]]
- [[state-space-attention-learning-context-dependent-memory-retentio]]
