# High-Fidelity Image Matting with Pixel-Space Diffusion Transformers

> https://huggingface.co/papers/2611.34929 (huggingface), filed 2026-11-30T13:58:38.640Z; raw backfilled 2026-11-30T14:55:06.039Z from the stored note (original abstract not cached)

## Abstract (as stored)
Diffusion models have shown strong potential for image matting by transferring generative priors learned from large-scale pretraining.

## Key claims (as stored)
- Two lightweight calibration modules, LayerShift and High-Pass Refiner, further improve regional opacity accuracy and boundary fidelity.
- Experiments across four benchmarks and two distinct pixel diffusion backbones demonstrate substantial improvements over existing methods, reducing SAD and gradient errors by 24-44% relative to RenderMatte on P3M-500-NP and AM-2K, while achieving competitive performance on AIM-500 and RenderMatte-2K.
