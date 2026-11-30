---
title: "Letting Models Manage Their Own Context: Where We Stand"
authors: ["Alessio Devoto","Avinash Vem","Tara Safavi","Sanjay Kariyappa","Yu-Hsuan Tseng","Paul Furgale","Ricardo Silveira Cabral"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["long context","model-driven context management","context api","agent harness","context compaction","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34147"
doi: null
arxivId: "2611.34147"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.438Z"
summary: "Agent harnesses today manage context on the model's behalf: when the window fills, the harness triggers a compaction that summarizes the history."
---
# Letting Models Manage Their Own Context: Where We Stand

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34147

## TL;DR
Agent harnesses today manage context on the model's behalf: when the window fills, the harness triggers a compaction that summarizes the history.

## Key claims
- We gave models control over their own context in \nooa, NVIDIA's open source agent harness, and compared the two strategies on document research and machine learning engineering across context budgets from 8K to 512K tokens.
- Models that use the context API effectively reach higher accuracy, often with fewer input tokens, especially at tight budgets: GPT 6.
- 1 nearly triples its score at a 32K budget on OfficeQA Pro v2 (21\%~rightarrow~56\%), and Kimi gains with up to 41\% fewer input tokens.

## Method
We study the alternative, model-driven context management, in which the model itself decides when and what to compact through a context API.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
