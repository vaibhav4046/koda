---
title: "DocSEAM: Bidirectional Cross-Page Encoding for Multi-Page Document Understanding"
authors: ["Hoang-Nhat Nguyen","Chen Change Loy"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["long context","vision-language models","vision encoder","language model","visual tokens","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34420"
doi: null
arxivId: "2611.34420"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.634Z"
summary: "Multi-page document vision-language models encode each page independently, creating a feature-level discontinuity at page boundaries: visual tokens are formed without access to content on adjacent pages, and the language model must reason over these page representations formed in isolation."
---
# DocSEAM: Bidirectional Cross-Page Encoding for Multi-Page Document Understanding

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34420

## TL;DR
Multi-page document vision-language models encode each page independently, creating a feature-level discontinuity at page boundaries: visual tokens are formed without access to content on adjacent pages, and the language model must reason over these page representations formed in isolation.

## Key claims
- After a supervised cross-page warm-up and multi-page fine-tuning with DocSEAM frozen, our 9B-parameter model achieves state-of-the-art results among the evaluated open-weight models of up to 10B parameters on five multi-page document VQA benchmarks.

## Method
We introduce DocSEAM (Document Selective Enrichment via Anchored Masking), a lightweight module inserted between a pretrained vision encoder and the language model that injects the inductive bias of local cross-page context into visual representations.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[dont-sleep-keep-watch-proactive-perception-for-computer-use-agen]]
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
