---
title: "Short versus Short: The Long-Horizon Baselines in \"You Don't Need Long Context\" Were Mostly Short"
authors: ["Jia Shen"]
publishedAt: "2026-11-07"
source: "openalex"
tags: ["topic modeling","natural language processing techniques","information retrieval and search behavior"]
status: "unread"
url: "https://doi.org/10.5281/zenodo.24032933"
doi: "10.5281/zenodo.24032933"
arxivId: null
validFrom: "2026-11-07"
validUntil: null
supersedes: null
noveltyDelta: 0.572
filedAt: "2026-11-30T14:00:12.944Z"
summary: "The paper critiques Belcak et al.'s claim that long contexts are unnecessary, showing their own baselines still use thousands of tokens and that cost savings are context‑dependent and often offset by higher nominal costs."
---
# Short versus Short: The Long-Horizon Baselines in "You Don't Need Long Context" Were Mostly Short

> Filed by KODA (groq) from openalex - https://doi.org/10.5281/zenodo.24032933

## TL;DR
The paper critiques Belcak et al.'s claim that long contexts are unnecessary, showing their own baselines still use thousands of tokens and that cost savings are context‑dependent and often offset by higher nominal costs.

## Key claims
- Median per‑task history lengths of 7.2K–32K tokens vs. ~256K token “long context” reference
- Compaction reduced token use in 17/22 configs but increased nominal cost in 21/22
- At least 26 of 41 reported accuracy differences are not statistically significant at p<0.05

## Method
Re‑analyzes reported token counts, cost calculations, and accuracy figures from Belcak et al., applying exact two‑sided McNemar tests to assess significance of differences.

## Limitations
Relies on the authors' reported rounded accuracies and token counts without access to raw data.

## Why it matters to you
Understanding the true impact of context length on performance and cost helps students design more efficient AI systems and avoid over‑optimistic claims about short‑context sufficiency.

## Related
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
- [[letting-models-manage-their-own-context-where-we-stand]]
