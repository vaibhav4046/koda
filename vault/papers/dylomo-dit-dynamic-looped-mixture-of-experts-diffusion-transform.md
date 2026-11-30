---
title: "DyLoMo-DiT: Dynamic Looped Mixture-of-Experts Diffusion Transformers"
authors: ["Lernie Li","Yuanliu Liu","Pengfei Xiong","Wei Zhang"]
publishedAt: "2026-11-23"
source: "huggingface"
tags: ["transformers","diffusion transformers","dit","mixture-of-experts","moe","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.30844"
doi: null
arxivId: "2611.30844"
validFrom: "2026-11-23"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.504Z"
summary: "Diffusion Transformers (DiTs) scale model capacity by increasing both parameter count and computation."
---
# DyLoMo-DiT: Dynamic Looped Mixture-of-Experts Diffusion Transformers

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.30844

## TL;DR
Diffusion Transformers (DiTs) scale model capacity by increasing both parameter count and computation.

## Key claims
- On ImageNet 256times256, DyLoMo-DiT reduces FID by 11-24% relative to DiT and 36-56% relative to DiT-MoE at matched parameter and compute budgets.
- For text-to-image generation, a scaled DyLoMo-DiT achieves a higher GenEval score than FLUX.
- 1 (0.

## Method
In this paper, we propose Dynamic Looped MoE DiT (DyLoMo-DiT), which reuses parameters rather than adding them: a weight-shared loop repeatedly applies the middle layers, while sparse experts allocate parameter capacity across tokens.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[attention-is-all-you-need]]
- [[mixture-of-loops-transformer]]
