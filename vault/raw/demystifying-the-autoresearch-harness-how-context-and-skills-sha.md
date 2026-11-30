# Demystifying the Autoresearch Harness: How Context and Skills Shape Self-Evolving Agents

> https://huggingface.co/papers/2611.28244 (huggingface), filed 2026-11-30T13:58:38.759Z; raw backfilled 2026-11-30T14:55:04.490Z from the stored note (original abstract not cached)

## Abstract (as stored)
Autoresearch agents, which autonomously design, run, and refine experiments, are accelerating scientific progress, particularly in AI research.

## Key claims (as stored)
- Across MLE-Bench and KernelBench with gpt-oss-120b, gpt-6-luna, and gpt-6-sol, we isolate the effects of individual harness design choices by evaluating each against a recency-truncation baseline within a shared agent framework.
- For context management, we find that preserving individually accessible records of past attempts is more effective than maintaining a rolling summary, with context folding performing best across all six settings and improving upon the baseline by up to 19.
- 2%.
