---
title: "CoT-Proxy: Cross-Format Transfer for Distilling Long-Horizon Policies"
authors: ["Dawid J. Kopiczko","Tijmen Blankevoort","Yuki M. Asano"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["reasoning","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.33148"
doi: null
arxivId: "2611.33148"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.506Z"
summary: "Reasoning models become long-horizon agents through reinforcement learning or, more cheaply, through fine-tuning on a stronger teacher's trajectories, which contain the teacher's chain-of-thought as well as its actions."
---
# CoT-Proxy: Cross-Format Transfer for Distilling Long-Horizon Policies

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.33148

## TL;DR
Reasoning models become long-horizon agents through reinforcement learning or, more cheaply, through fine-tuning on a stronger teacher's trajectories, which contain the teacher's chain-of-thought as well as its actions.

## Key claims
- Distilling the actions of Qwen3.
- 6-27B raises the task success of Qwen3-4B on AppWorld from 7% to 18% and that of Qwen3-32B from 12% to 25%.
- We further introduce CoT-proxies, short summaries of the teacher's reasoning placed after the empty reasoning block, which raise Qwen3-4B further, to 35%.

## Method
The standard fine-tuning approach imitates both, yet the strongest teachers are closed models whose chain-of-thought is hidden behind an API.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]]
- [[videocos-when-do-executable-world-states-help-video-reasoning-an]]
