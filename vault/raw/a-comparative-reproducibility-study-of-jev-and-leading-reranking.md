# A Comparative Reproducibility Study of Jev and Leading Reranking Models

> https://arxiv.org/abs/2611.37664 (arxiv), filed 2026-11-30T13:58:38.662Z; raw backfilled 2026-11-30T14:55:03.328Z from the stored note (original abstract not cached)

## Abstract (as stored)
Large Language Models achieve state-of-the-art effectiveness in zero-shot document reranking, but their reliance on autoregressive text generation makes them prohibitively slow and expensive for production search environments.

## Key claims (as stored)
- Large Language Models achieve state-of-the-art effectiveness in zero-shot document reranking, but their reliance on autoregressive text generation makes them prohibitively slow and expensive for production search environments.
- In this large-scale reproducibility study, we benchmark Jev, a novel decision model, against established neural rerankers and generative LLMs across 14 diverse datasets spanning web passage search (TREC DL), domain-specific retrieval (BEIR), and reasoning-intensive retrieval (BRIGHT).
- We find that Jev's pointwise graded mode (Score) achieves effectiveness comparable to GPT-4o-mini while delivering up to a 28$\times$ speedup and an 80% cost reduction.
