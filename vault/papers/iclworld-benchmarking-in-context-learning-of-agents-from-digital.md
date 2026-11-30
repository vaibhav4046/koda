---
title: "ICLWorld: Benchmarking In-Context Learning of Agents from Digital to Physical Worlds"
authors: ["Qingle Liu","Jieming Li","Pei-lin Li","Shenghan Zheng","Ruize Yang","Sunqi Fan","Deyao Hong","Huan-ang Gao","Meng-Hao Guo","Shuojin Yang"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["long context","in-context learning","agents","inference time","training-data contamination","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.32649"
doi: null
arxivId: "2611.32649"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.466Z"
summary: "In-context learning (ICL) lets agents acquire new rules from context and adapt to user-specific requirements at inference time."
---
# ICLWorld: Benchmarking In-Context Learning of Agents from Digital to Physical Worlds

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.32649

## TL;DR
In-context learning (ICL) lets agents acquire new rules from context and adapt to user-specific requirements at inference time.

## Key claims
- We build 30 environments, record 630 demonstration videos (10+ hours), and design 160 tasks with customized, often counter-intuitive rules that cannot be satisfied without learning from the context.
- Across six frontier models, the strongest agents, Claude Opus 5.
- 5 and GPT-6 Astra, succeed on 82% and 76% of computer-use runs but only 27% and 26% of robot-use runs, and a no-rule control reduces success to at most 8%.

## Method
We present ICLWorld, an online benchmark that evaluates the ICL of agents from digital to physical worlds, covering computer use and robot use, together with UIverse, a unified harness that turns every environment into a user interface.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[memgpt]]
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
