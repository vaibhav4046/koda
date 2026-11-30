# Stable Gated DeltaNet-2: Understanding and Mitigating Recurrent State Instability

> https://huggingface.co/papers/2611.34051 (huggingface), filed 2026-11-30T13:58:38.368Z; raw backfilled 2026-11-30T14:55:08.593Z from the stored note (original abstract not cached)

## Abstract (as stored)
Linear attention offers an efficient solution for long-sequence modeling via linear complexity and fixed-size recurrent states.

## Key claims (as stored)
- Gated DeltaNet-2 (GDN-2) introduces independent channel-wise control over erasure and writing, enhancing state-update expressiveness and in-context retrieval, yet it suffers from training failures during long-context training.
- Experiments on ~1.
- 6B parameter models show that achieves stable training alongside improved long-context retrieval.
