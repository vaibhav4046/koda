---
title: "Agent Learning from Single-Feedback Deployment Experience"
authors: ["Rong-Xi Tan","Yizhuo Li","Wenjie Wang","Xiaoye Qu","Qiwei Chen","Tong Zhu","Yun Luo","Zhi Wang","Chao Qian","Yu Cheng","Yang Yang","Yafu Li"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["llm agents","self-hosted models","parameter-based learning","single-rollout reinforcement learning","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.35765"
doi: null
arxivId: "2611.35765"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.545Z"
summary: "The success of LLM agents has attracted growing interest in deploying small-size, self-hosted models to serve as user assistants for everyday work."
---
# Agent Learning from Single-Feedback Deployment Experience

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.35765

## TL;DR
The success of LLM agents has attracted growing interest in deploying small-size, self-hosted models to serve as user assistants for everyday work.

## Key claims
- After deployment, users would like these assistants to improve as they work.
- Experiments on Gemma4-E4B-IT and Qwen3.
- 5-9B demonstrate the effectiveness of SRE in improving deployment-time performance, generalizing to unseen tasks, and preserving general capabilities.

## Method
Based on this observation, we propose Self-Rewarded Exploration (SRE), which expands additional trajectories from isolated task snapshots and uses the live feedback as an anchor to assign self-rewards.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[dont-just-trust-your-memory-evidence-linked-memory-reduces-memor]]
- [[mirix-20-multi-agent-memory-system]]
