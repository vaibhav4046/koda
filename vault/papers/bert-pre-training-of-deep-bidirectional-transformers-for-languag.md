---
title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding"
authors: ["Jacob Devlin","Ming-Wei Chang","Kenton Lee","Kristina Toutanova"]
publishedAt: "2018-10-11"
source: "arxiv"
tags: ["cs.cl"]
status: "unread"
url: "https://arxiv.org/abs/1810.04805"
doi: null
arxivId: "1810.04805"
validFrom: "2018-10-11"
validUntil: null
supersedes: null
noveltyDelta: 0.76
filedAt: "2026-11-30T15:26:24.143Z"
summary: "BERT pre-trains deep bidirectional Transformers on unlabeled text and fine‑tunes with a single output layer to achieve state‑of‑the‑art results on many NLP benchmarks."
---
# BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/1810.04805

## TL;DR
BERT pre-trains deep bidirectional Transformers on unlabeled text and fine‑tunes with a single output layer to achieve state‑of‑the‑art results on many NLP benchmarks.

## Key claims
- GLUE score 80.5% (+7.7 pts)
- MultiNLI accuracy 86.7% (+4.6 pts)
- SQuAD v2.0 F1 83.1% (+5.1 pts)

## Method
BERT jointly conditions on left and right context in all Transformer layers during unsupervised pre‑training, then adds one task‑specific output layer for fine‑tuning.

## Limitations
Performance gains rely on massive pre‑training data and compute resources.

## Why it matters to you
It shows how a single, simple pre‑trained model can dominate diverse language tasks, a key insight for students studying language models and efficient transfer learning.

## Related
- [[a-comparative-reproducibility-study-of-jev-and-leading-reranking]]
- [[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]]
- [[unlocking-the-power-of-loops-in-pretrained-llms-with-loop-residu]]
