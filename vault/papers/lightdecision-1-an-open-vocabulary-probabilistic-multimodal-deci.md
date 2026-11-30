---
title: "LightDecision-1: An Open-Vocabulary Probabilistic Multimodal Decision Model"
authors: ["1 Team","Junhao Shen","Mingqi Gao","Zishan Xu","Enjun Du","Zirong Chen","Xinye Li","Jinyang Huang","Zhanqiu Zhang","Yiwen Guo","Hong Cheng"]
publishedAt: "2026-11-27"
source: "huggingface"
tags: ["retrieval-augmented generation","open-vocabulary multimodal system-1 decision models","probability distribution over natural-language options","single forward pass","multimodal state","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.37375"
doi: null
arxivId: "2611.37375"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.436Z"
summary: "A visual agent acts on what it sees, and needs to observe at each step to make fast and scene-grounded decisions."
---
# LightDecision-1: An Open-Vocabulary Probabilistic Multimodal Decision Model

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.37375

## TL;DR
A visual agent acts on what it sees, and needs to observe at each step to make fast and scene-grounded decisions.

## Key claims
- However, existing System-1 decision models risk disrupting visual-semantic representations through reused vocabulary tokens, struggle to capture option interactions without order sensitivity, and scale poorly to large option sets.
- Thus, we introduce LightDecision-1, a family of 4B and 27B open-vocabulary multimodal System-1 decision models that produce a probability distribution over a variable set of natural-language options in a single forward pass.
- Then, we apply reinforcement learning for calibrated decisions with unbiased gradient estimates, sampling multiple options in parallel to improve calibration and training efficiency.

## Method
Thus, we introduce LightDecision-1, a family of 4B and 27B open-vocabulary multimodal System-1 decision models that produce a probability distribution over a variable set of natural-language options in a single forward pass.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]]
