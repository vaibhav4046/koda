---
title: "Privacy-Aware Adaptive Client Selection for Federated Retrieval-Augmented Generation"
authors: ["Ali Shams Saryazd","Abolfazl Gandomi"]
publishedAt: "2026-11-25"
source: "arxiv"
tags: ["cs.ir","cs.dc"]
status: "unread"
url: "https://arxiv.org/abs/2611.33890"
doi: null
arxivId: "2611.33890"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 0.687
filedAt: "2026-11-30T13:02:31.507Z"
summary: "PACS-FedRAG selects a subset of clients for federated retrieval, cutting query recipients by 70% but achieving modest evidence overlap (0.372) and answer accuracy (0.287)."
---
# Privacy-Aware Adaptive Client Selection for Federated Retrieval-Augmented Generation

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.33890

## TL;DR
PACS-FedRAG selects a subset of clients for federated retrieval, cutting query recipients by 70% but achieving modest evidence overlap (0.372) and answer accuracy (0.287).

## Key claims
- Selecting 3 of 10 clients reduces recipients by 70%
- Evidence overlap achieved: 0.372 (ceiling 0.375)
- Answer accuracy: 0.287 (below 0.645 baseline)

## Method
An online selector uses perturbed semantic profiles, evidence feedback, latency, payload cost, and exploration to choose clients for retrieval‑augmented generation.

## Limitations
Profile perturbation fails to ensure query or passage confidentiality.

## Why it matters to you
Understanding trade‑offs in privacy‑aware client selection helps students design efficient, secure federated retrieval systems.

## Related
- [[ca-rag-constraint-aligned-retrieval-for-structurally-faithful-lo]]
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
- [[retrieval-augmented-generation]]
