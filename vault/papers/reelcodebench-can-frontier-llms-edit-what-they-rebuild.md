---
title: "ReelCodeBench: Can Frontier LLMs Edit What They Rebuild?"
authors: ["Hohin Kwan","Hongyu Li","Hao Yu","Chi Hsu Tsai","Pei Yang","Houyuan Chen","Si Liu","Anyi Rao"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["large language models","vision-language model","diffusion video generation models","code-generating models"]
status: "unread"
url: "https://huggingface.co/papers/2611.36565"
doi: null
arxivId: "2611.36565"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.791
filedAt: "2026-11-30T12:54:48.178Z"
summary: "ReelCodeBench evaluates how well large language models can reconstruct videos from pixels as code and then edit that code per natural-language instructions, revealing that even top models retain only about 60% of intended edits."
---
# ReelCodeBench: Can Frontier LLMs Edit What They Rebuild?

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.36565

## TL;DR
ReelCodeBench evaluates how well large language models can reconstruct videos from pixels as code and then edit that code per natural-language instructions, revealing that even top models retain only about 60% of intended edits.

## Key claims
- 420 videos spanning 6 content types and 6 visual forms
- 844 edit requirements across spatial, temporal, and appearance edits
- Best editor preserves ~60% of required changes

## Method
Models generate code to recreate a reference video, then modify the code according to an edit prompt; evaluation uses a vision‑language model to answer rubric questions on rendered frames, measuring completion, preservation, and overall quality.

## Limitations
Edited videos lack ground‑truth, so scores rely on VLM‑based rubric judgments rather than direct pixel comparison.

## Why it matters to you
Understanding these limits helps students grasp the challenges of multimodal code generation and video editing, crucial for advancing AI‑driven creative tools.

## Related
- [[lost-in-the-middle]]
- [[dmtp-a-better-first-token-for-block-drafting-via-mtp]]
- [[memgpt]]
