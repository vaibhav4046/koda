---
title: "Stable Gated DeltaNet-2: Understanding and Mitigating Recurrent State Instability"
authors: ["Xichong Zhang","Xixuan Hao","Zhichen Liu","Le Zhou","Zeyu Zhang","Boyu Chen","Mingfei Lu","Zehao Lin","Bo Tang","Yonggang Zhang","Linyun Liu","Feiyu Xiong"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["long context","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34051"
doi: null
arxivId: "2611.34051"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.368Z"
summary: "Linear attention offers an efficient solution for long-sequence modeling via linear complexity and fixed-size recurrent states."
---
# Stable Gated DeltaNet-2: Understanding and Mitigating Recurrent State Instability

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34051

## TL;DR
Linear attention offers an efficient solution for long-sequence modeling via linear complexity and fixed-size recurrent states.

## Key claims
- Gated DeltaNet-2 (GDN-2) introduces independent channel-wise control over erasure and writing, enhancing state-update expressiveness and in-context retrieval, yet it suffers from training failures during long-context training.
- Experiments on ~1.
- 6B parameter models show that achieves stable training alongside improved long-context retrieval.

## Method
To resolve this, we propose , employing symmetric erasure to ensure non-expansive state propagation and decay-regulated residual writing to preserve writing flexibility.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[longllmlingua]]
- [[non-unitary-and-nonlinear-quantum-generative-large-model-design]]
