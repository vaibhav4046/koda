---
title: "State Space Attention: Learning Context-Dependent Memory Retention"
authors: ["Ege Çakar","Cengiz Pehlevan"]
publishedAt: "2026-11-25"
source: "arxiv"
tags: ["cs.lg","cs.cl"]
status: "unread"
url: "https://arxiv.org/abs/2611.33625"
doi: null
arxivId: "2611.33625"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 0.667
filedAt: "2026-11-30T12:46:19.242Z"
summary: "Standard attention's key-value cache grows linearly with context length."
---
# State Space Attention: Learning Context-Dependent Memory Retention

> Filed by KODA (extractive) from arxiv - https://arxiv.org/abs/2611.33625

## TL;DR
Standard attention's key-value cache grows linearly with context length.

## Key claims
- On our retrieval and reasoning benchmarks, SSA matches or comes within a few points of full attention on most tasks, far outperforms a Transformer with the same readable budget on every long-context retrieval task we evaluate, and matches or outperforms one with about 4 times that budget, while using constant inference memory.
- We also pretrain and post-train 400M-parameter models and measure how SSA's training and inference costs scale with context length and model size.

## Method
We train the scorer and reader jointly, either moving gradually from a differentiable soft weighting of memories to hard retention, or with hard retention from the start.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in long-context, rag, attention.

## Related
- [[attention-is-all-you-need]]
- [[lost-in-the-middle]]
- [[longllmlingua]]
