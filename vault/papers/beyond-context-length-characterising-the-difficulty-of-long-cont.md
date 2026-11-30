---
title: "Beyond Context Length: Characterising the Difficulty of Long-Context Reasoning"
authors: ["Shiwen Qin","Cameron Barker","Henry Gouk","Elliot J. Crowley","Shay B. Cohen","Mirella Lapata","Miao Li"]
publishedAt: "2026-10-15"
source: "openalex"
tags: ["topic modeling","multimodal machine learning applications","information retrieval and search behavior"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2610.22067"
doi: "10.48550/arxiv.2610.22067"
arxivId: null
validFrom: "2026-10-15"
validUntil: null
supersedes: null
noveltyDelta: 0.507
filedAt: "2026-11-30T16:03:48.692Z"
summary: "The paper introduces three factors—evidence scope, evidence dispersion, and reasoning depth—that better explain difficulty of long‑context reasoning than context length alone, and shows they strongly predict model performance on a new 6,550‑item QA benchmark (LURCH)."
---
# Beyond Context Length: Characterising the Difficulty of Long-Context Reasoning

> Filed by KODA (groq) from openalex - https://doi.org/10.48550/arxiv.2610.22067

## TL;DR
The paper introduces three factors—evidence scope, evidence dispersion, and reasoning depth—that better explain difficulty of long‑context reasoning than context length alone, and shows they strongly predict model performance on a new 6,550‑item QA benchmark (LURCH).

## Key claims
- Evidence scope, dispersion, and depth each have a strong negative correlation with model accuracy at fixed context length
- Performance drops sharply with longer contexts on questions with high evidence dispersion but stays stable on localized evidence
- Questions scoring moderately high on all three properties are harder than those extreme on only one

## Method
They built LURCH, a multi‑domain QA set with annotated evidence and reasoning graphs, then evaluated proprietary and open‑weight language models across varying context lengths, measuring the three difficulty properties.

## Limitations
The study only tests on a single benchmark and may not generalize to all long‑context tasks.

## Why it matters to you
Understanding these finer‑grained difficulty dimensions helps students design better models and evaluation methods for tasks that require integrating scattered information over long texts.

## Related
- [[unreal-unifying-retrieval-and-long-context-with-a-single-model]]
- [[head-dimension-matters-in-language-models-for-long-context-retri]]
- [[beyond-top-k-retrieval-evidence-placement-for-long-context-retri]]
