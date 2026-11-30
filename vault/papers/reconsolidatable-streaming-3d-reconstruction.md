---
title: "Reconsolidatable Streaming 3D Reconstruction"
authors: ["Yihang Chen","Lin-Zhuo Chen","Jian Gao","Jiacheng Dong","Yao Yao","Nan Xue","Xing Zhu","Yujun Shen","Yinghao Xu"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["reconsolidation mechanism","streaming reconstruction","hierarchical strategy","streaming mode"]
status: "unread"
url: "https://huggingface.co/papers/2611.36099"
doi: null
arxivId: "2611.36099"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.925
filedAt: "2026-11-30T12:54:47.039Z"
summary: "LingBot-Map 2.0 adds a Geometric Context Reconsolidation mode that periodically re‑processes keyframes with bidirectional attention, eliminating drift without offline refinement."
---
# Reconsolidatable Streaming 3D Reconstruction

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.36099

## TL;DR
LingBot-Map 2.0 adds a Geometric Context Reconsolidation mode that periodically re‑processes keyframes with bidirectional attention, eliminating drift without offline refinement.

## Key claims
- Achieves state‑of‑the‑art performance on 9 settings across 7 datasets
- Outperforms loop‑closure streaming methods and offline models on most benchmarks
- Reconsolidation runs feed‑forward only, no iterative optimization needed

## Method
The model keeps lower layers in causal streaming mode while upper layers can switch to a bidirectional reconsolidation mode that re‑encodes selected keyframes and updates the KV cache, sharing weights across modes.

## Limitations
Reconsolidation requires storing and re‑processing keyframes, increasing memory and compute at trigger times.

## Why it matters to you
It shows students how hierarchical attention and on‑the‑fly reconsolidation can dramatically improve streaming 3D reconstruction without costly post‑processing.

## Related
- [[attention-is-all-you-need]]
- [[memgpt]]
- [[state-space-attention-learning-context-dependent-memory-retentio]]
