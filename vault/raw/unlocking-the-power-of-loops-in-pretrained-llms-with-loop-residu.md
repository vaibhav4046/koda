# Unlocking the Power of Loops in Pretrained LLMs with Loop Residuals

> https://huggingface.co/papers/2611.31094 (huggingface), filed 2026-11-30T13:58:38.659Z; raw backfilled 2026-11-30T14:55:08.982Z from the stored note (original abstract not cached)

## Abstract (as stored)
Looped Transformers iterate a shared block of layers to increase computation without adding parameters, offering stronger performance and test-time scaling.

## Key claims (as stored)
- Across 6 pretrained LLMs from 3 model families and 9 benchmarks, LoopRes delivers significant and consistent gains: at 2x compute, it improves Qwen3-1.
- 7B-Base by 29.
- 1% over SFT, more than doubling the gain of the state-of-the-art baseline.
