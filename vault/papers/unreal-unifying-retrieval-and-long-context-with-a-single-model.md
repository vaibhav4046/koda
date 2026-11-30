---
title: "UNREAL: Unifying Retrieval and Long-Context with a Single Model"
authors: ["Edan Kinderman","Elad Hoffer","Yochai Blau","Brian Chmiel","Ron Banner","Daniel Soudry","Boris Ginsburg"]
publishedAt: "2026-10-06"
source: "openalex"
tags: ["topic modeling","information retrieval and search behavior","multimodal machine learning applications"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2610.08463"
doi: "10.48550/arxiv.2610.08463"
arxivId: null
validFrom: "2026-10-06"
validUntil: null
supersedes: null
noveltyDelta: 0.61
filedAt: "2026-11-30T14:05:26.698Z"
summary: "UNREAL adds <500K parameters to a frozen LLM to internally select evidence, boosting retrieval recall and long‑context task performance while cutting compute."
---
# UNREAL: Unifying Retrieval and Long-Context with a Single Model

> Filed by KODA (groq) from openalex - https://doi.org/10.48550/arxiv.2610.08463

## TL;DR
UNREAL adds <500K parameters to a frozen LLM to internally select evidence, boosting retrieval recall and long‑context task performance while cutting compute.

## Key claims
- Recall on HotpotQA improves from 49.1% to 73.2%
- NoLiMa accuracy rises from 1.0% to 24.83% at 128K tokens
- FLOPs and time‑to‑first‑token drop noticeably beyond ~32K token contexts

## Method
The model encodes document chunks and generates retrieval queries from the LLM's internal states, using a lightweight trainable head while keeping the backbone frozen.

## Limitations
Performance gains diminish for very short contexts where full‑context inference is cheap.

## Why it matters to you
It shows students how a single, small add‑on can unify retrieval and long‑context reasoning, offering a scalable way to handle massive evidence without retraining large models.

## Related
- [[wemm-ecom-advancing-multimodal-content-understanding-for-wechat]]
- [[retrieval-augmented-generation]]
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
