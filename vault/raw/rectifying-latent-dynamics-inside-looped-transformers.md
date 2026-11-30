# Rectifying Latent Dynamics inside Looped Transformers

> https://arxiv.org/abs/2611.37814 (arxiv), filed 2026-11-30T13:58:38.797Z; raw backfilled 2026-11-30T14:55:07.921Z from the stored note (original abstract not cached)

## Abstract (as stored)
Looped transformers iteratively refine token representations in the hidden space, providing a promising way for latent reasoning.

## Key claims (as stored)
- We analyse the latent dynamics and identify two potential causes for this phenomenon: 1) an excessively large update in the first loop directly leads tokens into the wrong space; 2) the persistent and stochastic late-stage drift pushes the tokens from right to wrong.
- To address these issues, we propose Rectifying Latent Dynamics (RLD), an explicit regulation approach comprising three components: 1) Recurrent Depth Modulator to inject recurrence depth signal and dynamically control the update magnitude according to token difficulty and loop iteration; 2) Latent Residual Rectifier to capture evolving update directions and rectify distorted traces, making the trace smoother and more coherent; 3) Update Clipping to constrain and slow down excessive latent updates and underscore step-by-step reasoning potential.
- With fewer than 5M trainable parameters, RLD is easy to deploy and generalizes well to multiple tasks and unseen recurrence depths.
