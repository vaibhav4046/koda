# CXL-SpecKV: A Disaggregated FPGA Speculative KV-Cache for Datacenter LLM Serving

> https://doi.org/10.1145/3748173.3779188 (openalex), filed 2026-11-30T14:21:41.370Z; raw backfilled 2026-11-30T14:55:04.329Z from the stored note (original abstract not cached)

## Abstract (as stored)
Large Language Models (LLMs) have revolutionized natural language processing tasks, but their deployment in datacenter environments faces significant challenges due to the massive memory requirements of key-value (KV) caches.

## Key claims (as stored)
- Our approach introduces three key innovations: (i) a CXL-based memory disaggregation framework that offloads KV-caches to remote FPGA memory with low latency, (ii) a speculative KV-cache prefetching mechanism that predicts and preloads future tokens' cache entries, and (iii) an FPGA-accelerated KV-cache compression and decompression engine that reduces memory bandwidth requirements by up to 4×.
- When evaluated on state-of-the-art LLM models, CXL-SpecKV achieves up to 3.
- 2× higher throughput compared to GPU-only baselines, while reducing memory costs by 2.
