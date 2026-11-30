---
title: "The Role of Recurrent Memory in Event-Based Vision"
authors: ["Xiao Xiang","Johan Lindqvist","Tim Brockmeyer","Antonio Orvieto"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.cv"]
status: "unread"
url: "https://arxiv.org/abs/2611.37880"
doi: null
arxivId: "2611.37880"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.785
filedAt: "2026-11-30T16:36:16.760Z"
summary: "The paper extends recurrent event‑camera detectors by using a 60× longer backpropagation horizon and decoupled temporal modules, achieving state‑of‑the‑art detection on Gen1 and 1Mpx datasets."
---
# The Role of Recurrent Memory in Event-Based Vision

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37880

## TL;DR
The paper extends recurrent event‑camera detectors by using a 60× longer backpropagation horizon and decoupled temporal modules, achieving state‑of‑the‑art detection on Gen1 and 1Mpx datasets.

## Key claims
- 60× longer gradient horizon than prior work
- Depth‑scaled training of stacked recurrent blocks improves detection
- Outperforms existing methods on Gen1 and 1Mpx benchmarks

## Method
They train temporal modules (state‑space models and linear attention) on frozen spatial features with a much longer BPTT window, and stack these recurrent blocks with depth‑scaled training.

## Limitations
The approach relies on frozen spatial features and may not generalize to entirely new visual domains.

## Why it matters to you
Understanding how long‑range memory and state tracking boost event‑based vision helps students design more robust perception systems for low‑latency, high‑speed applications.

## Related
- [[wait-which-look-should-multimodal-reasoning-models-believe]]
- [[motion-mamba-20-autoregressive-diffusion-mamba-for-long-horizon]]
- [[jeveration-system-one-models-now-generate]]
