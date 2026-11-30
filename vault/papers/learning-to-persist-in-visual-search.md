---
title: "Learning to Persist in Visual Search"
authors: ["Gabriel Sarch","Haoyang Wu","Yipeng Zhang","Linrong Cai","Katerina Fragkiadaki","Danqi Chen","Zhuang Liu"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["vision-language models","reinforcement learning","rollouts","policy"]
status: "unread"
url: "https://huggingface.co/papers/2611.36436"
doi: null
arxivId: "2611.36436"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.64
filedAt: "2026-11-30T16:36:15.861Z"
summary: "Persistent Exploration trains vision-language models to keep searching after failures, boosting hard visual search accuracy from 50% to 66%."
---
# Learning to Persist in Visual Search

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.36436

## TL;DR
Persistent Exploration trains vision-language models to keep searching after failures, boosting hard visual search accuracy from 50% to 66%.

## Key claims
- Accuracy on hard VisualProbe tasks rises from 50.0% to 66.0%
- Models start from Qwen3-VL-8B-Instruct and outperform comparable size baselines
- Training reduces premature confident errors and increases recovery rate

## Method
The method adds a reinforcement‑learning objective that rewards continued exploration after a failed attempt, using prior context to guide subsequent glances and a test‑time policy that decides when to stop.

## Limitations
It is evaluated only on the VisualProbe benchmark and may not generalize to other visual‑reasoning domains.

## Why it matters to you
Understanding how to persist after failure gives students insight into improving RL‑based visual search, a key challenge for language‑vision systems.

## Related
- [[relay-readout-driven-early-stopping-and-visual-relay-for-multimo]]
- [[learning-video-foresight-reasoning-from-unlabeled-videos-via-on]]
- [[wait-which-look-should-multimodal-reasoning-models-believe]]
