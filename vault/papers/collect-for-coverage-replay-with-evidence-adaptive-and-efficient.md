---
title: "Collect for Coverage, Replay with Evidence: Adaptive and Efficient On-Policy Distillation for Long-Horizon Agents"
authors: ["Haowen Hou","Gen Li","Ruilin Li","Yicheng Liu","Zhen Huang","Shuai Dong","Congcong Wang","Kaiwen Tuo","Hongrui Wu","Zelin Peng","Kanghui Tian","Ji Zhao"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["long context","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34756"
doi: null
arxivId: "2611.34756"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.768Z"
summary: "Fully online on-policy distillation (OPD) is costly for long-horizon agents because each update depends on fresh environment rollouts."
---
# Collect for Coverage, Replay with Evidence: Adaptive and Efficient On-Policy Distillation for Long-Horizon Agents

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34756

## TL;DR
Fully online on-policy distillation (OPD) is costly for long-horizon agents because each update depends on fresh environment rollouts.

## Key claims
- Across long-horizon tasks Software Engineering and Deep Research, CARE-OPD outperforms online OPD and prior prefix replay baselines.
- On SWE-bench Verified, it raises task success to 59.
- 5% while reducing end-to-end training time by 45% and environment actions by 44% relative to asynchronous online OPD.

## Method
We introduce CARE-OPD (Collect for coverAge, Replay with Evidence) to address both limitations.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
