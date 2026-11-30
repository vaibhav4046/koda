# RoboEvo^2: Recursive Robot Self-Improvement via Harness-Policy Co-Evolution

> https://huggingface.co/papers/2611.34675 (huggingface), filed 2026-11-30T13:58:38.735Z; raw backfilled 2026-11-30T14:55:08.143Z from the stored note (original abstract not cached)

## Abstract (as stored)
Robots should adapt to unfamiliar environments and acquire new skills through interaction, then execute those skills efficiently with practice.

## Key claims (as stored)
- Inspired by human learning through reasoning and practice, we propose RoboEvo^2, a framework for recursive harness-policy co-evolution.
- In Policy-to-Harness (P2H) evolution, policy failures guide a coding agent to search complementary Code, Code+ICL, and Code+Policy routes, consolidating verified solutions into reusable skills, routing strategies, and experience memory.
- In Harness-to-Policy (H2P) evolution, verified trajectories provide supervised training, while Counterfactual Preference Distillation (CPD) teaches the policy to favor successful corrections over failures from the same starting state.
