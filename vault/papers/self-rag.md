---
title: "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection"
authors: ["Akari Asai","Zeqiu Wu","Yizhong Wang","Avirup Sil","Hannaneh Hajishirzi"]
publishedAt: "2023-10-17"
source: "arxiv"
tags: ["rag","self-reflection","factuality"]
status: "unread"
url: "https://arxiv.org/abs/2310.11511"
doi: null
arxivId: "2310.11511"
validFrom: "2023-10-17"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T12:46:16.141Z"
summary: "Trains a model to decide when to retrieve and to critique its own output with reflection tokens, improving factuality and citation accuracy."
---
# Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection

## TL;DR
Trains a model to decide when to retrieve and to critique its own output with reflection tokens, improving factuality and citation accuracy.

## Key claims
- Self-RAG 7B and 13B outperform ChatGPT and retrieval-augmented Llama2-chat on open-domain QA, reasoning and fact verification.
- Reflection tokens make retrieval on-demand rather than always-on.
- Citation accuracy on long-form generation improves significantly.

## Method
A single LM generates special Retrieve, IsRel, IsSup and IsUse tokens, trained from critic-labelled data, and uses them for segment-level beam search.

## Limitations
Requires fine-tuning with reflection tokens; cannot be applied to a closed API model as-is.

## Why it matters to you
KODA's citation verifier is a lightweight, model-agnostic cousin of IsSup: every sentence must cite a chunk that exists.

## Related
- [[retrieval-augmented-generation]]
- [[memgpt]]
