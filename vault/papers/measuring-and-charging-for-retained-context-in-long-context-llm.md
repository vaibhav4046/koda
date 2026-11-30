---
title: "Measuring and Charging for Retained Context in Long-Context LLM Services"
authors: ["Yi Lu","Qianshi Lin","Yumeng Yang","Hongxia Wang"]
publishedAt: "2026-11-28"
source: "openalex"
tags: ["cloud computing and resource management","topic modeling","natural language processing techniques"]
status: "unread"
url: "https://doi.org/10.66977/xsci.2611.005c"
doi: "10.66977/xsci.2611.005c"
arxivId: null
validFrom: "2026-11-28"
validUntil: null
supersedes: null
noveltyDelta: 0.692
filedAt: "2026-11-30T14:00:08.436Z"
summary: "The paper proposes a three‑layer framework to bill long‑context LLM usage based on content relevance rather than raw token position, showing that relevance dominates cost and that caching can cut compute dramatically."
---
# Measuring and Charging for Retained Context in Long-Context LLM Services

> Filed by KODA (groq) from openalex - https://doi.org/10.66977/xsci.2611.005c

## TL;DR
The paper proposes a three‑layer framework to bill long‑context LLM usage based on content relevance rather than raw token position, showing that relevance dominates cost and that caching can cut compute dramatically.

## Key claims
- Cache hits cut repeated‑prefix compute cost by >100× at 65,536 tokens
- Calibrated simulations lower the 99th‑percentile session charge by 31‑42%
- Distance‑decay weighting schemes perform no better than a relevance‑only baseline

## Method
They run context‑ablation experiments to isolate relevance vs. position effects, measure a serving stack with caching, and simulate billing under different tariff models across providers.

## Limitations
The framework does not provide a validated utility estimator for actual answer quality.

## Why it matters to you
Understanding how much retained context truly contributes to LLM answers helps students design cost‑effective AI systems and pricing models.

## Related
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]
- [[fast-weights-recurrent-transformer]]
