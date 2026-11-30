# MemRSI: Learning Self-Improving Memory Agents via Recursive Policy-Harness Evolution

> https://arxiv.org/abs/2611.36706 (arxiv), filed 2026-11-30T13:58:38.781Z; raw backfilled 2026-11-30T14:55:07.072Z from the stored note (original abstract not cached)

## Abstract (as stored)
Effective memory management enables personalized agents to use historical interactions and adapt to evolving user needs, and recent advances in reinforcement learning (RL) have opened new opportunities for learning memory management policies.

## Key claims (as stored)
- As the policy improves, its remaining failure modes and learning needs change, while a fixed harness continues to organize interaction, feedback, and optimization according to its original design, which can limit further improvement.
- To address this challenge, this paper introduces MemRSI, a framework for learning self-improving personal memory agents through recursive policy-harness evolution.
- MemRSI builds a multimodal Memory Environment with a structured Memory Bank, validated operations, source evidence, and outcome feedback; initializes the manager through Memory Policy Learning with SFT and State-Conditioned GRPO (SC-GRPO); and applies Recursive Policy-Harness Evolution, in which the manager diagnoses its own failures, revises the harness, and keeps a revision only when further learning improves memory utility.
