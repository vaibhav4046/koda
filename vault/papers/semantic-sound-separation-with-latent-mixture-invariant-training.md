---
title: "Semantic Sound Separation with Latent Mixture Invariant Training"
authors: ["Dimitrios Bralios","Henry Li","Robin Scheibler","Arnaud Doucet","John R. Hershey"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.sd","eess.as"]
status: "unread"
url: "https://arxiv.org/abs/2611.37874"
doi: null
arxivId: "2611.37874"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.865
filedAt: "2026-11-30T13:10:57.153Z"
summary: "Latent MixIT learns source‑specific semantic embeddings from unlabeled mixtures, enabling prompt‑free, semantically grounded audio separation and zero‑shot audio‑text retrieval."
---
# Semantic Sound Separation with Latent Mixture Invariant Training

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37874

## TL;DR
Latent MixIT learns source‑specific semantic embeddings from unlabeled mixtures, enabling prompt‑free, semantically grounded audio separation and zero‑shot audio‑text retrieval.

## Key claims
- Learns source embeddings without isolated source signals
- Reduces over‑separation when combined with audio‑domain separation loss
- Outperforms unsupervised embeddings on low‑energy sources in the FUSS Retrieval Benchmark

## Method
Extends the MixIT loss to a pre‑trained audio embedding space to train latent source representations, then jointly optimizes with a waveform separation objective across multiple architectures.

## Limitations
Relies on a pre‑trained audio embedding model, so performance is bounded by its quality.

## Why it matters to you
It shows students how to obtain semantically meaningful audio separations without costly labeled data, linking representation learning to practical retrieval tasks.

## Related
- [[gui-jev-grounded-action-selection-for-fast-gui-automation]]
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]]
- [[state-space-attention-learning-context-dependent-memory-retentio]]
