---
title: "Rethinking Retrieval in the Long-Context Era: Training-Free Semantic Trees for Adaptive Context Construction"
authors: ["Zhe Xu","Tianhao Liao","Zhenqing Ling","Ying Shen","Yaliang Li","Daoyuan Chen"]
publishedAt: "2026-10-25"
source: "openalex"
tags: ["topic modeling","information retrieval and search behavior","natural language processing techniques"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2610.34146"
doi: "10.48550/arxiv.2610.34146"
arxivId: null
validFrom: "2026-10-25"
validUntil: null
supersedes: null
noveltyDelta: 0.587
filedAt: "2026-11-30T14:05:27.913Z"
summary: "The paper presents a training‑free semantic‑tree framework that selects and organizes parts of a full document to improve QA performance, cutting context length by over half while boosting accuracy."
---
# Rethinking Retrieval in the Long-Context Era: Training-Free Semantic Trees for Adaptive Context Construction

> Filed by KODA (groq) from openalex - https://doi.org/10.48550/arxiv.2610.34146

## TL;DR
The paper presents a training‑free semantic‑tree framework that selects and organizes parts of a full document to improve QA performance, cutting context length by over half while boosting accuracy.

## Key claims
- Improves average QA‑F1 by 1.72 points versus full‑context prompting
- Reduces answer‑context length by 58.55%
- Works across four frontier answer models on three LongBench tasks

## Method
It builds a reusable semantic hierarchy of the document in one generation, then uses structural‑semantic scoring and lexical attribution to pick relevant nodes and their ancestors for the query.

## Limitations
Relies on the quality of the initial semantic hierarchy and may not generalize to non‑textual or highly noisy data.

## Why it matters to you
Shows students how to efficiently retrieve and structure information for large‑context models, a key skill for building effective AI systems.

## Related
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
- [[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]]
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]
