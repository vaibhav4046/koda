---
title: "Residual Guidance for Real-Time Interactive Video Generation"
authors: ["NaHyeon Park","Kyeong-Hwan Moon","Youjin Jeon","Hyunjung Shim"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["long context","real-time interactive video generation","streaming models","context inertia","cache","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.32820"
doi: null
arxivId: "2611.32820"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.544Z"
summary: "Real-time interactive video generation allows users to change the prompt during generation to steer the evolving video."
---
# Residual Guidance for Real-Time Interactive Video Generation

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.32820

## TL;DR
Real-time interactive video generation allows users to change the prompt during generation to steer the evolving video.

## Key claims
- Across settings ranging from a single switch to long multi-switch generation, RG substantially improves prompt switching capability on existing streaming models, including those with dedicated switching mechanisms, while largely retaining visual quality.

## Method
Rather than editing the cache, we propose Residual Guidance (RG), a simple, training-free method that counteracts context inertia with a correction measured outside the cache.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
