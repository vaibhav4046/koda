---
title: "HOG-WAM: Improving Visual Robustness through Future Gradient Prediction"
authors: ["Boxuan Dong","Yupeng Qian","Ying Wu","Heshuai Li","Junhao Tan","Zhenxiong Tan","Weijia Wu","Weihao Yu"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["retrieval-augmented generation","world-action models","histograms of oriented gradients (hog)","structural supervision","hog diffusion transformer (dit)","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34811"
doi: null
arxivId: "2611.34811"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.656Z"
summary: "World-action models jointly predict future observations and actions, yet visual corruption can disrupt the resulting policies."
---
# HOG-WAM: Improving Visual Robustness through Future Gradient Prediction

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34811

## TL;DR
World-action models jointly predict future observations and actions, yet visual corruption can disrupt the resulting policies.

## Key claims
- We evaluate four controlled observation corruptions through a visual-corruption extension of RoboTwin, termed RoboTwin-Plus; HOG-WAM achieves the highest success among the compared policies under all four.
- Mixed-noise success increases from 78.
- 86% to 82.

## Method
We introduce HOG-WAM, which adds future Histograms of Oriented Gradients (HOG) as structural supervision derived directly from demonstration images.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
