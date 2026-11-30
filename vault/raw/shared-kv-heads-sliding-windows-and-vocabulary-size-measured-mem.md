# Shared KV Heads, Sliding Windows, and Vocabulary Size: Measured Memory and Retrieval Trade-offs in LLaMA 7B, Mistral 7B, and Qwen2.5-7B

> https://arxiv.org/abs/2611.37273 (arxiv), filed 2026-11-30T13:58:38.816Z; raw backfilled 2026-11-30T14:55:08.478Z from the stored note (original abstract not cached)

## Abstract (as stored)
Three widely used 7B-class language models, original LLaMA 7B, Mistral 7B v0.

## Key claims (as stored)
- Three widely used 7B-class language models, original LLaMA 7B, Mistral 7B v0.
- 1, and Qwen2.
- 5-7B, differ in three design choices that decide what fits on a small GPU: how many key-value (KV) heads the attention layers keep (32, 8, and 4), whether attention is limited to a sliding window (4,096 tokens in Mistral), and how large the vocabulary is (32,000 versus 151,643 tokens).
