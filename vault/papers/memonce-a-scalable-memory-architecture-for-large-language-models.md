---
title: "MemOnce: A Scalable Memory Architecture for Large Language Models"
authors: ["Chang Nie","Chaoyou Fu","Songlin Liu","Yiqing Hu","Caifeng Shan"]
publishedAt: "2026-11-20"
source: "huggingface"
tags: ["long context","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.27973"
doi: null
arxivId: "2611.27973"
validFrom: "2026-11-20"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.482Z"
summary: "Deploying large language models (LLMs) in long-horizon and continual interactions requires maintaining reusable memory states for future inference, posing challenges for existing architectures."
---
# MemOnce: A Scalable Memory Architecture for Large Language Models

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.27973

## TL;DR
Deploying large language models (LLMs) in long-horizon and continual interactions requires maintaining reusable memory states for future inference, posing challenges for existing architectures.

## Key claims
- Coupling these two designs enables efficient on-the-fly memory loading and KV cache decoding, drastically reducing the GPU memory footprint and achieving linear-time complexity.
- We conduct extensive experiments to show that MemOnce outperforms Transformers and other architectures across varying model sizes, context lengths, and training paradigms (pretraining and post-training adaptation).
- In particular, adapting Qwen3.

## Method
We introduce MemOnce, a foundation architecture that learns scalable memory states for language models.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
