---
title: "TokenDance: Scaling Multi-Agent LLM Serving via Collective KV Cache Sharing"
authors: ["Zhuohang Bian","Feiyang Wu","Chengrui Zhang","Hangcheng Dong","Yun Eric Liang","Youwei Zhuo"]
publishedAt: "2026-04-03"
source: "openalex"
tags: ["underrated","llm agents","parallel computing and optimization techniques","natural language processing techniques","advanced database systems and queries","preloaded"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2604.03143"
doi: "10.48550/arxiv.2604.03143"
arxivId: null
validFrom: "2026-04-03"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T14:21:41.525Z"
summary: "Multi-agent LLM applications organize execution in synchronized rounds where a central scheduler gathers outputs from all agents and redistributes the combined context."
---
# TokenDance: Scaling Multi-Agent LLM Serving via Collective KV Cache Sharing

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from openalex - https://doi.org/10.48550/arxiv.2604.03143
> Underrated: cited 15× — 15 since 2025; core to today's 'inference' practice

## TL;DR
Multi-agent LLM applications organize execution in synchronized rounds where a central scheduler gathers outputs from all agents and redistributes the combined context.

## Key claims
- Its Diff-Aware Storage encodes sibling caches as block-sparse diffs against a single master copy, achieving 11-17x compression on representative workloads.
- Evaluation on GenerativeAgents and AgentSociety shows that TokenDance supports up to 2.
- 7x more concurrent agents than vLLM with prefix caching under SLO requirement, reduces per-agent KV Cache storage by up to 17.

## Method
We present TokenDance, a system that scales the number of concurrent agents by exploiting the All-Gather pattern for collective KV Cache sharing.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[-bench-benchmarking-multi-user-task-completion-in-shared-interac]]
- [[accelerating-experimental-spintronics-research-through-context-p]]
