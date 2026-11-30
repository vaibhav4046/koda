---
title: "On the Computational Complexity of Retrieval-Augmented Generation"
authors: ["Angshul Majumdar"]
publishedAt: "2026-11-25"
source: "openalex"
tags: ["topic modeling","information retrieval and search behavior","natural language processing techniques"]
status: "unread"
url: "https://doi.org/10.20944/preprints202611.2579.v1"
doi: "10.20944/preprints202611.2579.v1"
arxivId: null
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 0.709
filedAt: "2026-11-30T13:02:11.985Z"
summary: "The paper proves that exactly fitting a stochastic retrieval-augmented generation model to a rational query-answer table is generally as hard as the existential theory of the reals, but becomes NP‑complete under limited corpus constraints and polynomial in several restricted cases."
---
# On the Computational Complexity of Retrieval-Augmented Generation

> Filed by KODA (groq) from openalex - https://doi.org/10.20944/preprints202611.2579.v1

## TL;DR
The paper proves that exactly fitting a stochastic retrieval-augmented generation model to a rational query-answer table is generally as hard as the existential theory of the reals, but becomes NP‑complete under limited corpus constraints and polynomial in several restricted cases.

## Key claims
- Exact fitting is ET‑R-complete via reduction to exact nonnegative matrix factorization
- NP‑complete even when each query mixes ≤2 documents, with only 3 answer classes and strictly positive probabilities
- Polynomial‑time solutions exist for one‑document retrieval, two learned components, or two‑document retrieval with fixed component distributions

## Method
The authors construct reductions to known hard problems and derive closed‑form mixing weights, a binary linear program for corpus selection, and monotone conditional updates to characterize complexity across model variants.

## Limitations
Results apply to exact fitting of finite rational tables, not to approximate fitting or typical inference in real‑world RAG systems.

## Why it matters to you
Understanding these complexity limits helps students gauge when RAG models can be trained efficiently versus when they face fundamental computational barriers.

## Related
- [[retrieval-augmented-generation]]
- [[lost-in-the-middle]]
- [[reelcodebench-can-frontier-llms-edit-what-they-rebuild]]
