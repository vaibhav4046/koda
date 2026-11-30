---
title: "Beyond the Happy Path: Generalizing Robot World Models from Simulated Failures"
authors: ["Zhiyue Zhao","Mingyu Liu","Bolin Zhang","Liyang Li","Guangyu Huang","Canyu Zhao","Jinchuan Shi","Haokai Zhang","Hao Chen","Chunhua Shen"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["retrieval-augmented generation","robot world models","action-conditioned models","object-motion error","static baseline","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.33925"
doi: null
arxivId: "2611.33925"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.857Z"
summary: "Robot world models are increasingly used to evaluate and plan policies, yet robot training data are dominated by successful demonstrations."
---
# Beyond the Happy Path: Generalizing Robot World Models from Simulated Failures

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.33925

## TL;DR
Robot world models are increasingly used to evaluate and plan policies, yet robot training data are dominated by successful demonstrations.

## Key claims
- Across five pretrained action-conditioned models, object-motion error is at most 10.
- 4% lower than that of a static baseline that copies the first frame, and two models are worse than this baseline.
- We construct the Reforge dataset of 62k simulated trajectories by perturbing reference grasps in position, orientation, and closure timing, recording each resulting push, slip, or failed pickup with ground-truth object pose, contact, and surface points.

## Method
We present WorldReforge, which teaches world models what happens when manipulation goes wrong.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
