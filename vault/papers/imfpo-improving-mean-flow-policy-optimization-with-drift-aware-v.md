---
title: "iMFPO: Improving Mean Flow Policy Optimization with Drift-Aware Velocity Alignment for Embodied Control"
authors: ["Lisiyu Pan","Ting Huang","Zeyu Zhang","Hao Tang"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["retrieval-augmented generation","flow-based generative policies","embodied control","one-step generation","reward-driven policy optimization","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.33922"
doi: null
arxivId: "2611.33922"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.628Z"
summary: "Flow-based generative policies offer expressive action modeling for embodied control, yet achieving efficient one-step generation under reward-driven policy optimization remains challenging."
---
# iMFPO: Improving Mean Flow Policy Optimization with Drift-Aware Velocity Alignment for Embodied Control

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.33922

## TL;DR
Flow-based generative policies offer expressive action modeling for embodied control, yet achieving efficient one-step generation under reward-driven policy optimization remains challenging.

## Key claims
- Flow-based generative policies offer expressive action modeling for embodied control, yet achieving efficient one-step generation under reward-driven policy optimization remains challenging.
- At inference, iMFPO directly generates actions through interval-averaged velocity prediction, achieving one-step control without iterative flow integration.
- Across Go2, G1, H1, and Spot, zero-latent evaluation yields mean returns of 35.

## Method
To address this challenge, we propose iMFPO, a one-step generative policy optimization framework with decoupled velocity learning and drift-aware velocity alignment.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
