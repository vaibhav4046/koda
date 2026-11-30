---
title: "MemRSI: Learning Self-Improving Memory Agents via Recursive Policy-Harness Evolution"
authors: ["Litong Liu","Tianxin Wei","Yuanchen Bei","Sikai Cheng","Xuying Ning","Zihao Li","Zhining Liu","Jiaru Zou","Haonan Wang","Zhenrui Yue","Dongqi Fu","Jianhui Sun"]
publishedAt: "2026-11-26"
source: "arxiv"
tags: ["memory","cs.cl","cs.ai","cs.lg","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.36706"
doi: null
arxivId: "2611.36706"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.781Z"
summary: "Effective memory management enables personalized agents to use historical interactions and adapt to evolving user needs, and recent advances in reinforcement learning (RL) have opened new opportunities for learning memory management policies."
---
# MemRSI: Learning Self-Improving Memory Agents via Recursive Policy-Harness Evolution

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.36706

## TL;DR
Effective memory management enables personalized agents to use historical interactions and adapt to evolving user needs, and recent advances in reinforcement learning (RL) have opened new opportunities for learning memory management policies.

## Key claims
- As the policy improves, its remaining failure modes and learning needs change, while a fixed harness continues to organize interaction, feedback, and optimization according to its original design, which can limit further improvement.
- To address this challenge, this paper introduces MemRSI, a framework for learning self-improving personal memory agents through recursive policy-harness evolution.
- MemRSI builds a multimodal Memory Environment with a structured Memory Bank, validated operations, source evidence, and outcome feedback; initializes the manager through Memory Policy Learning with SFT and State-Conditioned GRPO (SC-GRPO); and applies Recursive Policy-Harness Evolution, in which the manager diagnoses its own failures, revises the harness, and keeps a revision only when further learning improves memory utility.

## Method
However, memory policy learning typically relies on a harness designed in advance.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[scaling-laws-for-llm-memory-sparsity]]
- [[prep-predictive-polymorphic-memory-for-long-form-egocentric-vide]]
