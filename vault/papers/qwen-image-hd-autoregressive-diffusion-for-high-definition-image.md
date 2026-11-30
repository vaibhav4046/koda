---
title: "Qwen-Image-HD: Autoregressive Diffusion for High Definition Image Generation"
authors: ["Zihao Liu","Zekai Zhang","Shengming Yin","Zikai Zhou","Donghao Zhou","Chenyang Zhu","Lihan Jiang","Ningyuan Tang","Bingxuan Zhao","Yanran Zhang","Yan Shu","Zhening Liu"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["long context","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.32736"
doi: null
arxivId: "2611.32736"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.563Z"
summary: "Fine-tuning a generator on a complete high-resolution canvas requires long image sequences and substantial computation, yet local regions can still exhibit unnatural repetitive stripes when training resources are limited."
---
# Qwen-Image-HD: Autoregressive Diffusion for High Definition Image Generation

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.32736

## TL;DR
Fine-tuning a generator on a complete high-resolution canvas requires long image sequences and substantial computation, yet local regions can still exhibit unnatural repetitive stripes when training resources are limited.

## Key claims
- We introduce Qwen-Image-HD, which adapts Qwen-Image 2.
- 0 to high-resolution synthesis through local training and blockwise autoregressive generation.
- Each prediction covers a target tile at 1K scale, conditioned on high-resolution upper and left neighbors and a compressed historical thumbnail.

## Method
We introduce Qwen-Image-HD, which adapts Qwen-Image 2.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
