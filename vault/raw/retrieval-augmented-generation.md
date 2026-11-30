# Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks

> https://arxiv.org/abs/2005.11401 (arxiv), filed 2026-11-30T12:46:16.141Z; raw backfilled 2026-11-30T14:55:08.075Z from the stored note (original abstract not cached)

## Abstract (as stored)
Combines a parametric seq2seq generator with a non-parametric dense index of Wikipedia so the model can look facts up instead of memorising them.

## Key claims (as stored)
- RAG sets the state of the art on three open-domain QA benchmarks: Natural Questions, WebQuestions and CuratedTrec.
- RAG generates more specific, diverse and factual language than a parametric-only BART baseline.
- The knowledge index can be swapped to update the model's world knowledge without retraining.
