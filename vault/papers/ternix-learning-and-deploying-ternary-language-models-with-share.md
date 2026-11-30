---
title: "Ternix: Learning and Deploying Ternary Language Models with Shared Scaling"
authors: ["Guoxiang Xu","Guozhen Ji","Qi Sun","Cheng Zhuo"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: []
status: "unread"
url: "https://huggingface.co/papers/2611.36480"
doi: null
arxivId: "2611.36480"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.809
filedAt: "2026-11-30T14:57:56.590Z"
summary: "Ternix-9B is a ternary language model that matches 76.9% of its BF16 teacher’s performance while fitting in a 2.53 GB weight file and running at 32.19–51.85 tokens/s on CPUs."
---
# Ternix: Learning and Deploying Ternary Language Models with Shared Scaling

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.36480

## TL;DR
Ternix-9B is a ternary language model that matches 76.9% of its BF16 teacher’s performance while fitting in a 2.53 GB weight file and running at 32.19–51.85 tokens/s on CPUs.

## Key claims
- 50.16% mean benchmark score (76.9% of BF16 teacher)
- 2.53 GB CPU execution weight file
- 32.19 tokens/s on Intel Core Ultra 5, 51.85 tokens/s on Apple M6

## Method
The model learns ternary weights and shared scaling factors via online distillation from Qwen3.5‑9B, using compact encoding, table‑lookup ops, and parallel scheduling for CPU inference.

## Limitations
Performance is still below full‑precision models, achieving only ~77% of teacher accuracy.

## Why it matters to you
It shows how to run sizable LLMs efficiently on common CPUs, enabling on‑device AI for students without GPU access.

## Related
- [[scaling-context-down-for-on-device-tabular-foundation-models]]
- [[unlocking-the-power-of-loops-in-pretrained-llms-with-loop-residu]]
- [[rodel-role-decoupled-learning-for-context-distillation]]
