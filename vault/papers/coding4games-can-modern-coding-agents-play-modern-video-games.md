---
title: "Coding4Games: Can Modern Coding Agents Play Modern Video Games?"
authors: ["Shifang Zhao","Haoyu Wang","Yuyang Yin","Dong Chen","Xingyilang Yin","Yunkang Tao","Honghao Chen","Guangzhi Wang","Yiran Wang","Junfu Pu","Cheng Cheng","Xiaodong Cun"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["long context","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.31974"
doi: null
arxivId: "2611.31974"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.761Z"
summary: "Games, especially modern AAA games, challenge language models to perceive complex scenes, control actions, and make decisions over long horizons."
---
# Coding4Games: Can Modern Coding Agents Play Modern Video Games?

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.31974

## TL;DR
Games, especially modern AAA games, challenge language models to perceive complex scenes, control actions, and make decisions over long horizons.

## Key claims
- We thus introduce Coding4Games, a benchmark for evaluating whether coding agents can develop standalone programs that play modern games through visual observations and standard game inputs.
- Coding4Games has three defining features: 1) Diverse Modern Games, covering 15 games with diverse visual, strategic, and control demands; 2) Development-Test Separation, in which a coding agent uses a sandbox and the standard player interface to iteratively develop a program, after which the selected program is frozen and independently tested without language-model inference; and 3) Outcome and Process Evaluation, which measures not only game performance and reliability but also how agents use feedback, revise programs, and resolve problems during development.
- Across 15 games, the best program per game outscores the strongest GUI baseline on 13 and ties it on one.

## Method
Existing game benchmarks primarily test language models as computer-use agents that query a language model throughout play, incurring repeated inference cost and, in real-time games, acting while the environment continues to evolve.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
