---
title: "Closed-form weight edits for long context"
authors: ["Hermann Hans Klie"]
publishedAt: "2026-11-24"
source: "openalex"
tags: ["topic modeling","natural language processing techniques","advanced neural network applications"]
status: "unread"
url: "https://doi.org/10.5281/zenodo.24492836"
doi: "10.5281/zenodo.24492836"
arxivId: null
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 0.574
filedAt: "2026-11-30T16:03:49.316Z"
summary: "The authors edit 453 M weights of a 30 B‑parameter model so it can handle up to 1 M tokens, matching a sibling trained on 262 k tokens, without any gradient updates."
---
# Closed-form weight edits for long context

> Filed by KODA (groq) from openalex - https://doi.org/10.5281/zenodo.24492836

## TL;DR
The authors edit 453 M weights of a 30 B‑parameter model so it can handle up to 1 M tokens, matching a sibling trained on 262 k tokens, without any gradient updates.

## Key claims
- 65,536‑token model upgraded to 1,000,000‑token context
- 453 M weights edited in a 30 B‑parameter model
- No gradients or model merging used

## Method
They treat the context wall as a dynamical system, solve it stage‑by‑stage, and write closed‑form position‑bias and rank‑1 edits (including a new RoPE base) directly into the key projection and other weights.

## Limitations
The approach is demonstrated only on a single 30 B model and may not generalize to other architectures or tasks.

## Why it matters to you
It shows how weight‑space programming can dramatically extend context length without costly retraining, a useful trick for students exploring efficient model scaling.

## Related
- [[depthkv-layer-dependent-kv-cache-pruning-for-long-context-llm-in]]
- [[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]]
- [[compressing-kv-cache-for-long-context-llm-inference-with-inter-l]]
