---
title: "Bathys: Advancing Deep Search Agents"
authors: ["Zixuan Chen","Shengyou Yuan","Nang Yuan","Ming Ma","Zelin Xiao","Lin Zhou","Siyuan Luo","Jiaqi Su","Chengrui Wu","Tiankuo Yao","Nairong Zheng","Cong Pang"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["long context","deep search agents","verifiable question synthesis","post-training","online reinforcement learning","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.32660"
doi: null
arxivId: "2611.32660"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.575Z"
summary: "Deep search is a critical capability for agents tackling complex, open-ended tasks, where solving a problem requires iterative information gathering, query reformulation, and evidence-based verification rather than a single retrieval step."
---
# Bathys: Advancing Deep Search Agents

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.32660

## TL;DR
Deep search is a critical capability for agents tackling complex, open-ended tasks, where solving a problem requires iterative information gathering, query reformulation, and evidence-based verification rather than a single retrieval step.

## Key claims
- To address these requirements, we present Bathys 9B and 27B deep search agents built around a training framework that spans verifiable question synthesis, post-training, and online reinforcement learning (RL) under context compression.
- Curated trajectories underpin a pipeline of supervised fine-tuning (SFT), Kahneman-Tversky Optimization (KTO), and Compaction-Managed Group Sequence Policy Optimization (CM-GSPO): SFT provides a stable foundation for tool use over long horizons and query reformulation; KTO uses binary feedback on trajectories to improve the selection of answers grounded in evidence; CM-GSPO optimizes execution sub-trajectories with length-normalized likelihood ratios on the recorded rollout contexts and reweights sub-trajectory advantages to correct the extra weighting introduced by independently averaging sub-trajectory losses.
- Bathys 9B and 27B attain 66.

## Method
To address these requirements, we present Bathys 9B and 27B deep search agents built around a training framework that spans verifiable question synthesis, post-training, and online reinforcement learning (RL) under context compression.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
