# Scaling Laws for LLM Memory Sparsity

> https://arxiv.org/abs/2611.37471 (arxiv), filed 2026-11-30T13:58:38.577Z; raw backfilled 2026-11-30T14:55:08.317Z from the stored note (original abstract not cached)

## Abstract (as stored)
Sparse memory architectures offer a route to expanding language-model capacity while accessing only a small fraction of parameters per token.

## Key claims (as stored)
- We introduce scaling laws for Product Key Memory (PKM) that capture how active parameters, memory capacity, and training tokens jointly determine loss, using 421 measured training endpoints from 44 configurations spanning dense Transformers, PKM, token-indexed memory (STEM), and MoE, with total parameter capacities reaching 21.
- 9B and training budgets reaching 128B tokens.
- The fitted laws reveal distinct regions of architectural advantage: PKM achieves the lowest predicted loss when capacity is abundant relative to compute, MoE is preferred in an intermediate regime, and dense Transformers become preferable when compute is abundant relative to capacity.
