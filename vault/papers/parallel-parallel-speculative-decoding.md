---
title: "Parallel-Parallel Speculative Decoding"
authors: ["Michael Hersche","Ilias Mc Auliffe","Nicolas Menet","Abbas Rahimi"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.ai","cs.lg"]
status: "unread"
url: "https://arxiv.org/abs/2611.37439"
doi: null
arxivId: "2611.37439"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.678
filedAt: "2026-11-30T14:12:52.617Z"
summary: "PaPaSpec runs a multi-layer latent‑conditioned drafter in parallel with verification, eliminating drafting latency and boosting inference speed."
---
# Parallel-Parallel Speculative Decoding

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37439

## TL;DR
PaPaSpec runs a multi-layer latent‑conditioned drafter in parallel with verification, eliminating drafting latency and boosting inference speed.

## Key claims
- 3.44‑5.98× speedup on single‑request H100 decoding (7 benchmarks)
- 19‑31% faster than DFlash, 9‑18% faster than D‑PACE
- 5‑10% gain in vLLM single‑batch and 1.7‑11.1% in multi‑batch up to 16 requests

## Method
It introduces a prefix and depth‑causal latent conditioning that lets each drafter layer only see already computed target latents, allowing concurrent drafting and verification and iterative refinement of drafts.

## Limitations
Speed gains depend on hardware that can run drafting and verification truly concurrently, e.g., H100 GPUs.

## Why it matters to you
Understanding PaPaSpec shows how parallel speculative decoding can dramatically cut latency for large language models, a key concern for students studying efficient AI inference.

## Related
- [[dmtp-a-better-first-token-for-block-drafting-via-mtp]]
- [[save-wam-speculative-action-verification-with-environment-feedba]]
- [[scaling-laws-for-llm-memory-sparsity]]
