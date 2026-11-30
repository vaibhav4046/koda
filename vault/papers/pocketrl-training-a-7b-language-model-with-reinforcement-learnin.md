---
title: "PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090"
authors: ["Stephen Chung","Wenyu Du"]
publishedAt: "2026-11-27"
source: "huggingface"
tags: ["reinforcement learning with verifiable rewards (rlvr)","large language models","post-training","memory-efficient training"]
status: "unread"
url: "https://huggingface.co/papers/2611.37942"
doi: null
arxivId: "2611.37942"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.685
filedAt: "2026-11-30T14:58:06.341Z"
summary: "PocketRL trains a 7B language model with RL on a single RTX 5090 in under 8 hours for $4.71 by compressing gradients with ActGRA and using 16-bit weights plus extra precision, cutting memory by 84%."
---
# PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.37942

## TL;DR
PocketRL trains a 7B language model with RL on a single RTX 5090 in under 8 hours for $4.71 by compressing gradients with ActGRA and using 16-bit weights plus extra precision, cutting memory by 84%.

## Key claims
- Memory use reduced by 84% for 7B model
- Training cost $4.71 (~9% of comparable models)
- ActGRA retains 45% of gradient at rank 128 vs 7% for random projection

## Method
ActGRA projects gradients onto a QR‑derived basis of layer activations, and weights are stored in 16‑bit format with an additional half‑byte to capture rounding error, preserving small updates while saving memory.

## Limitations
Accuracy may still lag behind full‑precision, large‑scale baselines despite the savings.

## Why it matters to you
It shows students how clever compression and low‑precision tricks can make expensive RL fine‑tuning affordable on consumer GPUs.

## Related
- [[bathys-advancing-deep-search-agents]]
- [[rtaq-reasoning-termination-aware-quantization-for-mixture-of-exp]]
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]]
