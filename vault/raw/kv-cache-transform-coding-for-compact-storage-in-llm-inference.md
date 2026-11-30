# KV Cache Transform Coding for Compact Storage in LLM Inference

> https://doi.org/10.48550/arxiv.2511.01815 (openalex), filed 2026-11-30T14:21:41.524Z; raw backfilled 2026-11-30T14:55:06.397Z from the stored note (original abstract not cached)

## Abstract (as stored)
Serving large language models (LLMs) at scale necessitates efficient key-value (KV) cache management.

## Key claims (as stored)
- By exploiting redundancies in KV caches, KVTC achieves up to 20$\times$ compression while maintaining reasoning and long-context accuracy, and 40$\times$ or higher for specific use cases.
- We test KVTC with Llama 3, Mistral NeMo, and R1-Qwen 2.
- 5 models across benchmarks including AIME25, GSM8K, LiveCodeBench, LongBench, MATH-500, MMLU, Qasper and RULER.
