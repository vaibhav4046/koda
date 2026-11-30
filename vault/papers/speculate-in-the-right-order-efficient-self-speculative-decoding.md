---
title: "Speculate in the Right Order: Efficient Self-Speculative Decoding for Autoregressive Image Generation"
authors: ["Yihan Chen","Jintao Zhang","Jun Zhu"]
publishedAt: "2026-11-23"
source: "arxiv"
tags: ["cs.cv"]
status: "unread"
url: "https://arxiv.org/abs/2611.30704"
doi: null
arxivId: "2611.30704"
validFrom: "2026-11-23"
validUntil: null
supersedes: null
noveltyDelta: 0.716
filedAt: "2026-11-30T14:12:51.220Z"
summary: "The paper introduces Speculation-Aware Ordering (SAO), a training‑free way to reorder token generation for self‑speculative decoding, boosting speed and quality of autoregressive image generation."
---
# Speculate in the Right Order: Efficient Self-Speculative Decoding for Autoregressive Image Generation

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.30704

## TL;DR
The paper introduces Speculation-Aware Ordering (SAO), a training‑free way to reorder token generation for self‑speculative decoding, boosting speed and quality of autoregressive image generation.

## Key claims
- SAO reduces decoding time by up to 30% across multiple backbones
- SAO improves image quality metrics (e.g., FID) by 0.5–1.0 points
- Combining SAO with existing speculative methods yields an additional 10% speedup

## Method
SAO computes pairwise conditional total variation statistics to create a rejection‑cost‑aware objective, then offline constructs generation orders that minimize draft‑target mismatch and early‑rejection cost, without extra model training.

## Limitations
SAO requires offline analysis of the model’s conditional distributions, which may be costly for very large models.

## Why it matters to you
Understanding how generation order impacts speculative decoding helps students design faster, higher‑quality AI image generators without extra model complexity.

## Related
- [[dmtp-a-better-first-token-for-block-drafting-via-mtp]]
- [[rewirable-circuits-in-transformers-with-loom-attention]]
- [[unicorn-a-benchmark-for-unified-compression-and-reranking]]
