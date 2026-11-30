---
title: "Rectifying Latent Dynamics inside Looped Transformers"
authors: ["Jizhihui Liu","Mingyue Guo","Jinpeng Wang","Lu Wang","Yaowei Wang"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["reasoning","cs.cl","cs.cv","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37814"
doi: null
arxivId: "2611.37814"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.797Z"
summary: "Looped transformers iteratively refine token representations in the hidden space, providing a promising way for latent reasoning."
---
# Rectifying Latent Dynamics inside Looped Transformers

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37814

## TL;DR
Looped transformers iteratively refine token representations in the hidden space, providing a promising way for latent reasoning.

## Key claims
- We analyse the latent dynamics and identify two potential causes for this phenomenon: 1) an excessively large update in the first loop directly leads tokens into the wrong space; 2) the persistent and stochastic late-stage drift pushes the tokens from right to wrong.
- To address these issues, we propose Rectifying Latent Dynamics (RLD), an explicit regulation approach comprising three components: 1) Recurrent Depth Modulator to inject recurrence depth signal and dynamically control the update magnitude according to token difficulty and loop iteration; 2) Latent Residual Rectifier to capture evolving update directions and rectify distorted traces, making the trace smoother and more coherent; 3) Update Clipping to constrain and slow down excessive latent updates and underscore step-by-step reasoning potential.
- With fewer than 5M trainable parameters, RLD is easy to deploy and generalizes well to multiple tasks and unseen recurrence depths.

## Method
To address these issues, we propose Rectifying Latent Dynamics (RLD), an explicit regulation approach comprising three components: 1) Recurrent Depth Modulator to inject recurrence depth signal and dynamically control the update magnitude according to token difficulty and loop iteration; 2) Latent Residual Rectifier to capture evolving update directions and rectify distorted traces, making the trace smoother and more coherent; 3) Update Clipping to constrain and slow down excessive latent updates and underscore step-by-step reasoning potential.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[mmpact-autonomous-multimodal-context-compaction-for-llm-agents]]
- [[a-single-pass-captures-the-gain-of-document-assessment-in-retrie]]
