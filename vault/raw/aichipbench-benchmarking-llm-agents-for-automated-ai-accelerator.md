# AIChipBench: Benchmarking LLM Agents for Automated AI Accelerator Design

> https://huggingface.co/papers/2611.33093 (huggingface), filed 2026-11-30T13:58:38.827Z; raw backfilled 2026-11-30T14:55:03.702Z from the stored note (original abstract not cached)

## Abstract (as stored)
A language-model decoder carries state between decoding steps, and in hardware a wrong state update can leave the current token correct and corrupt the output several tokens later, so a design can pass output tests and still be wrong.

## Key claims (as stored)
- Agents implement quantized Qwen3.
- 5, Gemma 3, Gemma 4, and Llama 3.
- 2 decoders in synthesizable register-transfer-level (RTL) code against an executable integer reference that specifies the outputs and the stored state at every decoding step.
