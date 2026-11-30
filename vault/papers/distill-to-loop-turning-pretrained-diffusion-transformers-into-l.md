---
title: "Distill to Loop: Turning Pretrained Diffusion Transformers into Looped Models with Adjustable Depth"
authors: ["Chenru Wang","Shengwei An"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["transformers","looped transformers","shared weights","looped diffusion transformers","pretrained non-looped diffusion transformer","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.31977"
doi: null
arxivId: "2611.31977"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.807Z"
summary: "Looped transformers reuse one block of shared weights along the depth of the network."
---
# Distill to Loop: Turning Pretrained Diffusion Transformers into Looped Models with Adjustable Depth

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.31977

## TL;DR
Looped transformers reuse one block of shared weights along the depth of the network.

## Key claims
- Meanwhile, because a looped model produces an output after every loop, we also construct loop guidance between the outputs of different loop counts, which improves the generated samples at little extra compute.
- On SD3-medium, a looped student with about 37% of the teacher's parameters matches the teacher on average over GenEval, ImageReward, PickScore and HPSv2.
- 1 with two to four loops, and with two loops it uses about 58% of the teacher's compute.

## Method
We propose Distill to Loop (Dooop), which distills a pretrained non-looped diffusion transformer into a looped student whose blocks are initialized from the teacher's.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[unlocking-the-power-of-loops-in-pretrained-llms-with-loop-residu]]
- [[attention-is-all-you-need]]
