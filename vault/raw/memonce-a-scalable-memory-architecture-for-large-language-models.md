# MemOnce: A Scalable Memory Architecture for Large Language Models

> https://huggingface.co/papers/2611.27973 (huggingface), filed 2026-11-30T13:58:38.482Z; raw backfilled 2026-11-30T14:55:07.029Z from the stored note (original abstract not cached)

## Abstract (as stored)
Deploying large language models (LLMs) in long-horizon and continual interactions requires maintaining reusable memory states for future inference, posing challenges for existing architectures.

## Key claims (as stored)
- Coupling these two designs enables efficient on-the-fly memory loading and KV cache decoding, drastically reducing the GPU memory footprint and achieving linear-time complexity.
- We conduct extensive experiments to show that MemOnce outperforms Transformers and other architectures across varying model sizes, context lengths, and training paradigms (pretraining and post-training adaptation).
- In particular, adapting Qwen3.
