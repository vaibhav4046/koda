---
title: "Maco-RL: Scaling Agent Capabilities with Mixed-Task Reinforcement Learning"
authors: ["Jiacheng Zhang","Qixing Zhou","Haiyang Wang","Qipeng Gu","Shuzhe Wu","Feiyang Pan","Lue Fan","Dandan Tu","Zhaoxiang Zhang"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["retrieval-augmented generation","mixed-task reinforcement learning","mixrl","unified policy","distillation","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34703"
doi: null
arxivId: "2611.34703"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.514Z"
summary: "Mixed-task reinforcement learning (MixRL) directly trains a unified policy across domains to continually expand agent capabilities without training separate specialists or requiring an extra distillation stage."
---
# Maco-RL: Scaling Agent Capabilities with Mixed-Task Reinforcement Learning

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34703

## TL;DR
Mixed-task reinforcement learning (MixRL) directly trains a unified policy across domains to continually expand agent capabilities without training separate specialists or requiring an extra distillation stage.

## Key claims
- Despite its appeal, scaling MixRL poses significant challenges in achieving stable and efficient mixed-task learning, effectively allocating rollout compute, and supporting continual domain expansion.
- Experiments on five benchmarks show Maco-RL raises Qwen3.
- 5-27B's overall score from 43.

## Method
To address these challenges, we propose Maco-RL, an approach that effectively scales MixRL.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
