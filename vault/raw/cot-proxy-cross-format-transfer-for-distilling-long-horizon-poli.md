# CoT-Proxy: Cross-Format Transfer for Distilling Long-Horizon Policies

> https://huggingface.co/papers/2611.33148 (huggingface), filed 2026-11-30T13:58:38.506Z; raw backfilled 2026-11-30T14:55:04.276Z from the stored note (original abstract not cached)

## Abstract (as stored)
Reasoning models become long-horizon agents through reinforcement learning or, more cheaply, through fine-tuning on a stronger teacher's trajectories, which contain the teacher's chain-of-thought as well as its actions.

## Key claims (as stored)
- Distilling the actions of Qwen3.
- 6-27B raises the task success of Qwen3-4B on AppWorld from 7% to 18% and that of Qwen3-32B from 12% to 25%.
- We further introduce CoT-proxies, short summaries of the teacher's reasoning placed after the empty reasoning block, which raise Qwen3-4B further, to 35%.
