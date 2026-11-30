# Compressing Kv Cache for Long-Context LLM Inference with Inter-Layer Attention Similarity

> https://doi.org/10.1109/icassp55912.2026.11464826 (openalex), filed 2026-11-30T14:21:41.529Z; raw backfilled 2026-11-30T14:55:04.232Z from the stored note (original abstract not cached)

## Abstract (as stored)
The rapid expansion of context windows in Large Language Models (LLMs) enables complex long-document tasks, but dramatically increases inference memory usage due to linear KV cache growth.

## Key claims (as stored)
- Our approach is based on two key observations: (1) tokens at the beginning and end of the context are most critical for next-token prediction, and (2) attention scores for distant tokens are highly redundant across layers.
- Experiments on real-world long-context benchmarks show that POD reduces KV cache memory by up to 35% without sacrificing performance.
