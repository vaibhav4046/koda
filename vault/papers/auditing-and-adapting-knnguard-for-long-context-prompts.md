---
title: "Auditing and Adapting kNNGuard for Long-Context Prompts"
authors: ["Niccolò Ronchetti"]
publishedAt: "2026-11-20"
source: "openalex"
tags: ["adversarial robustness in machine learning","hate speech and cyberbullying detection","topic modeling"]
status: "unread"
url: "https://doi.org/10.48550/arxiv.2611.27084"
doi: "10.48550/arxiv.2611.27084"
arxivId: null
validFrom: "2026-11-20"
validUntil: null
supersedes: null
noveltyDelta: 0.784
filedAt: "2026-11-30T16:03:50.412Z"
summary: "The paper identifies why kNNGuard fails on long prompts and proposes three training‑free fixes that restore performance, especially for content‑moderation tasks."
---
# Auditing and Adapting kNNGuard for Long-Context Prompts

> Filed by KODA (groq) from openalex - https://doi.org/10.48550/arxiv.2611.27084

## TL;DR
The paper identifies why kNNGuard fails on long prompts and proposes three training‑free fixes that restore performance, especially for content‑moderation tasks.

## Key claims
- Standard kNNGuard LE AUROC drops from 0.742 to 0.554 on >1000‑token inputs
- Dual‑bank routing raises long‑context LE AUROC to 0.828 (+0.274)
- Fused kNNGuard FE AUROC improves to 0.886 (+0.164) with no latency cost

## Method
They analyze hidden‑state drift, embedding truncation, and final‑token dilution, then test a length‑routed dual bank, a long‑context embedding model, and strided window pooling as training‑free adaptations.

## Limitations
Sentence‑embedding kNN remains near random on hallucination detection for long texts.

## Why it matters to you
Understanding and fixing long‑context guardrails helps students build safer, more reliable LLM applications that handle extensive inputs.

## Related
- [[retrieval-augmented-generation-for-document-question-answering-a]]
- [[rethinking-retrieval-in-the-long-context-era-training-free-seman]]
- [[measuring-and-charging-for-retained-context-in-long-context-llm]]
