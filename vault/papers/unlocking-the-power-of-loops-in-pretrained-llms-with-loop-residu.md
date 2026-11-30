---
title: "Unlocking the Power of Loops in Pretrained LLMs with Loop Residuals"
authors: ["Xuanlei Zhao","Hailun Xu","Kai Wang","Yang Luo","Yingxuan Ren","Zirui Zhu","Yuxuan Lou","Kun Xu","Yan Wang","Kanchan Sarkar","Yang You"]
publishedAt: "2026-11-23"
source: "huggingface"
tags: ["transformers","looped transformers","shared block of layers","training from scratch","llms","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.31094"
doi: null
arxivId: "2611.31094"
validFrom: "2026-11-23"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.659Z"
summary: "Looped Transformers iterate a shared block of layers to increase computation without adding parameters, offering stronger performance and test-time scaling."
---
# Unlocking the Power of Loops in Pretrained LLMs with Loop Residuals

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.31094

## TL;DR
Looped Transformers iterate a shared block of layers to increase computation without adding parameters, offering stronger performance and test-time scaling.

## Key claims
- Across 6 pretrained LLMs from 3 model families and 9 benchmarks, LoopRes delivers significant and consistent gains: at 2x compute, it improves Qwen3-1.
- 7B-Base by 29.
- 1% over SFT, more than doubling the gain of the state-of-the-art baseline.

## Method
We propose LoopRes, an effective, scalable, and simple approach that turns loops into significant and consistent gains for pretrained LLMs.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[attention-is-all-you-need]]
- [[mixture-of-loops-transformer]]
