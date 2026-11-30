# Mixture-of-Loops Transformer

> https://huggingface.co/papers/2611.34923 (huggingface), filed 2026-11-30T13:58:38.415Z; raw backfilled 2026-11-30T14:55:07.156Z from the stored note (original abstract not cached)

## Abstract (as stored)
Looped Transformers boost expressivity by reusing shared layers across loops, yet at the cost of efficiency.

## Key claims (as stored)
- In 400B-token pretraining, U-MoLT outperforms OLMo3 across 700M/1.
- 5B dense and 3B MoE models, achieving 1.
- 7x validation cross-entropy (CE) token efficiency at 700M while improving 3B MoE 10-domain perplexity by 0.
