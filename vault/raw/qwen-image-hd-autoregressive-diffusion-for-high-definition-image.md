# Qwen-Image-HD: Autoregressive Diffusion for High Definition Image Generation

> https://huggingface.co/papers/2611.32736 (huggingface), filed 2026-11-30T13:58:38.563Z; raw backfilled 2026-11-30T14:55:07.813Z from the stored note (original abstract not cached)

## Abstract (as stored)
Fine-tuning a generator on a complete high-resolution canvas requires long image sequences and substantial computation, yet local regions can still exhibit unnatural repetitive stripes when training resources are limited.

## Key claims (as stored)
- We introduce Qwen-Image-HD, which adapts Qwen-Image 2.
- 0 to high-resolution synthesis through local training and blockwise autoregressive generation.
- Each prediction covers a target tile at 1K scale, conditioned on high-resolution upper and left neighbors and a compressed historical thumbnail.
