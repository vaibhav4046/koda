# VeriCache: Turning Lossy KV Cache into Lossless LLM Inference

> https://doi.org/10.48550/arxiv.2605.17613 (openalex), filed 2026-11-30T14:21:41.540Z; raw backfilled 2026-11-30T14:55:09.011Z from the stored note (original abstract not cached)

## Abstract (as stored)
The large size of the KV cache has become a major bottleneck for serving LLMs with increasing context lengths.

## Key claims (as stored)
- The insight is two-fold: (1) compressed-KV decoding can be parallelized with full-KV swap, because one is HBM-bandwidth-bound and the other is PCIe/network-bound, and (2) the compressed KV cache often produces output similar to the full KV cache, allowing a long drafting horizon to amortize each full-KV swap.
- Experimental results show that VeriCache achieves up to 4X higher throughput than full-KV inference while producing identical outputs.
