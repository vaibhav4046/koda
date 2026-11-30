---
title: "Sage-Med: Scaling Medical Multimodal Intelligence"
authors: ["Med Team","Ming Hu","Cheng Tang","Wei Li","Rongbin Li","Feilong Tang","Junru Hu","Hongze Zhu","Qiujuan Yan","Huanze Tang","Shaocong Wei","Siyuan Yan"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["evaluation","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34575"
doi: null
arxivId: "2611.34575"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.556Z"
summary: "Establishing effective scaling laws for medical multimodal large language models (MLLMs) remains a persistent and fundamental challenge."
---
# Sage-Med: Scaling Medical Multimodal Intelligence

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34575

## TL;DR
Establishing effective scaling laws for medical multimodal large language models (MLLMs) remains a persistent and fundamental challenge.

## Key claims
- Our systematic evaluation shows that existing medical MLLMs tend to underperform frontier general-purpose MLLMs across a range of medical tasks, while scaling model size primarily improves text capabilities rather than multimodal perception, and enabling reasoning modes fails to close this visual gap.
- To investigate how medical multimodal intelligence scales in practice, we introduce Sage-Med-Preview, a 35B-parameter medical multimodal model with 3B activated parameters, built by combining stage-specific curation over 322.
- 7 million candidate records with a progressive training curriculum spanning medical pretraining, staged supervised fine-tuning, and adaptive reinforcement learning.

## Method
To investigate how medical multimodal intelligence scales in practice, we introduce Sage-Med-Preview, a 35B-parameter medical multimodal model with 3B activated parameters, built by combining stage-specific curation over 322.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[lost-in-the-middle]]
- [[self-evolving-evaluation-environments-for-computer-use-agents]]
