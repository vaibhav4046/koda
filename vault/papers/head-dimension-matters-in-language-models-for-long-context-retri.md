---
title: "Head Dimension Matters in Language Models for Long-Context Retrieval"
authors: ["Seiya Tokui","Shoichiro Yamaguchi","Sosuke Kobayashi"]
publishedAt: "2026-10-23"
source: "openalex"
tags: ["topic modeling","information retrieval and search behavior","multimodal machine learning applications"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2610.32213"
doi: "10.48550/arxiv.2610.32213"
arxivId: null
validFrom: "2026-10-23"
validUntil: null
supersedes: null
noveltyDelta: 0.589
filedAt: "2026-11-30T14:05:27.151Z"
summary: "Wider attention heads improve long-context retrieval performance without hurting pretraining loss or short-context tasks."
---
# Head Dimension Matters in Language Models for Long-Context Retrieval

> Filed by KODA (groq) from openalex - https://doi.org/10.48550/arxiv.2610.32213

## TL;DR
Wider attention heads improve long-context retrieval performance without hurting pretraining loss or short-context tasks.

## Key claims
- Retrieval accuracy increases as head dimension grows while keeping model size constant
- Pretraining loss and short-context task scores remain roughly unchanged across head sizes
- Freezing attention projections still yields retrieval gains with wider heads

## Method
Trained models of equal parameter count with varying head dimensions, evaluated on long-context retrieval benchmarks and short-context tasks, plus ablations freezing attention weights during continual pretraining.

## Limitations
Findings are based on specific model sizes and datasets, so generalization to all architectures is uncertain.

## Why it matters to you
Understanding head dimension helps students design more effective large-language models for tasks requiring extensive context, a key challenge in AI research.

## Related
- [[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]]
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
