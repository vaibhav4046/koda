# Don't Sleep, Keep Watch: Proactive Perception for Computer-Use Agents

> https://huggingface.co/papers/2611.28947 (huggingface), filed 2026-11-30T13:58:38.612Z; raw backfilled 2026-11-30T14:55:04.993Z from the stored note (original abstract not cached)

## Abstract (as stored)
Computer-use agents (CUAs) built on vision-language models are increasingly entrusted with long-horizon tasks in live desktop, web, and mobile environments, where the screen keeps changing on its own.

## Key claims (as stored)
- NightWatch couples the VLM agent with NightWatch-0.
- 8B, a lightweight System-1 model that performs streaming monitoring of the interface state and keeps the agent synchronized with the evolving environment at low computational cost and latency, thereby grounding each decision in the current state rather than an outdated snapshot and reducing both stale actions and idle waiting while preserving task success.
- Experiments on desktop and dynamic web environments (OSWorld-Verified and DynaCU-Bench) show that NightWatch, driven by a watcher of only 0.
