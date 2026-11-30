---
title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"
authors: ["Patrick Lewis","Ethan Perez","Aleksandra Piktus","Fabio Petroni","Vladimir Karpukhin","Naman Goyal","Heinrich Küttler","Mike Lewis","Wen-tau Yih","Tim Rocktäschel","Sebastian Riedel","Douwe Kiela"]
publishedAt: "2020-05-22"
source: "arxiv"
tags: ["rag","retrieval","question-answering"]
status: "unread"
url: "https://arxiv.org/abs/2005.11401"
doi: null
arxivId: "2005.11401"
validFrom: "2020-05-22"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T12:46:16.141Z"
summary: "Combines a parametric seq2seq generator with a non-parametric dense index of Wikipedia so the model can look facts up instead of memorising them."
---
# Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks

## TL;DR
Combines a parametric seq2seq generator with a non-parametric dense index of Wikipedia so the model can look facts up instead of memorising them.

## Key claims
- RAG sets the state of the art on three open-domain QA benchmarks: Natural Questions, WebQuestions and CuratedTrec.
- RAG generates more specific, diverse and factual language than a parametric-only BART baseline.
- The knowledge index can be swapped to update the model's world knowledge without retraining.

## Method
A DPR bi-encoder retrieves top-k passages from a 21M-passage Wikipedia index; BART conditions on them, marginalising per sequence (RAG-Sequence) or per token (RAG-Token).

## Limitations
Retrieval quality bounds answer quality, and the model always retrieves even when it does not need to, which [[self-rag]] addresses.

## Why it matters to you
This is the pattern behind KODA's chat: retrieve from your vault first, then answer with citations.

## Related
- [[self-rag]]
- [[lost-in-the-middle]]
- [[attention-is-all-you-need]]
