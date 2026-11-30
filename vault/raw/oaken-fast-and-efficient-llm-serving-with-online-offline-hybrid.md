# Oaken: Fast and Efficient LLM Serving with Online-Offline Hybrid KV Cache Quantization

> https://doi.org/10.1145/3695053.3731019 (openalex), filed 2026-11-30T14:21:41.538Z; raw backfilled 2026-11-30T14:55:07.418Z from the stored note (original abstract not cached)

## Abstract (as stored)
Modern Large Language Model (LLM) serving system batches multiple requests to achieve high throughput, while batching attention operations is challenging, rendering memory bandwidth a critical bottleneck.

## Key claims (as stored)
- Modern Large Language Model (LLM) serving system batches multiple requests to achieve high throughput, while batching attention operations is challenging, rendering memory bandwidth a critical bottleneck.
- , INT4) for most values, selectively using higher bitwidth (e.
- , FP16) for outlier values.
