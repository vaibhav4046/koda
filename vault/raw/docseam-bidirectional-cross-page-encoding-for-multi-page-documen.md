# DocSEAM: Bidirectional Cross-Page Encoding for Multi-Page Document Understanding

> https://huggingface.co/papers/2611.34420 (huggingface), filed 2026-11-30T13:58:38.634Z; raw backfilled 2026-11-30T14:55:04.793Z from the stored note (original abstract not cached)

## Abstract (as stored)
Multi-page document vision-language models encode each page independently, creating a feature-level discontinuity at page boundaries: visual tokens are formed without access to content on adjacent pages, and the language model must reason over these page representations formed in isolation.

## Key claims (as stored)
- After a supervised cross-page warm-up and multi-page fine-tuning with DocSEAM frozen, our 9B-parameter model achieves state-of-the-art results among the evaluated open-weight models of up to 10B parameters on five multi-page document VQA benchmarks.
