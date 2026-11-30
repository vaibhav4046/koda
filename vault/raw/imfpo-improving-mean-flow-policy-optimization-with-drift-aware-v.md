# iMFPO: Improving Mean Flow Policy Optimization with Drift-Aware Velocity Alignment for Embodied Control

> https://huggingface.co/papers/2611.33922 (huggingface), filed 2026-11-30T13:58:38.628Z; raw backfilled 2026-11-30T14:55:06.229Z from the stored note (original abstract not cached)

## Abstract (as stored)
Flow-based generative policies offer expressive action modeling for embodied control, yet achieving efficient one-step generation under reward-driven policy optimization remains challenging.

## Key claims (as stored)
- Flow-based generative policies offer expressive action modeling for embodied control, yet achieving efficient one-step generation under reward-driven policy optimization remains challenging.
- At inference, iMFPO directly generates actions through interval-averaged velocity prediction, achieving one-step control without iterative flow integration.
- Across Go2, G1, H1, and Spot, zero-latent evaluation yields mean returns of 35.
