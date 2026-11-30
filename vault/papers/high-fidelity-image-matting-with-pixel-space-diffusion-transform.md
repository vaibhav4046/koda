---
title: "High-Fidelity Image Matting with Pixel-Space Diffusion Transformers"
authors: ["Baihan Yang","Xin Lin","Yufan Wei","Baiang Li","Yuheng Liu","Juanxi Tian","Xiaohui Xie","Truong Nguyen"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["transformers","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34929"
doi: null
arxivId: "2611.34929"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.640Z"
summary: "Diffusion models have shown strong potential for image matting by transferring generative priors learned from large-scale pretraining."
---
# High-Fidelity Image Matting with Pixel-Space Diffusion Transformers

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34929

## TL;DR
Diffusion models have shown strong potential for image matting by transferring generative priors learned from large-scale pretraining.

## Key claims
- Two lightweight calibration modules, LayerShift and High-Pass Refiner, further improve regional opacity accuracy and boundary fidelity.
- Experiments across four benchmarks and two distinct pixel diffusion backbones demonstrate substantial improvements over existing methods, reducing SAD and gradient errors by 24-44% relative to RenderMatte on P3M-500-NP and AM-2K, while achieving competitive performance on AIM-500 and RenderMatte-2K.

## Method
We present PixelMatte, a framework that adapts pretrained pixel-space diffusion transformers for high-fidelity image matting.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[attention-is-all-you-need]]
- [[dylomo-dit-dynamic-looped-mixture-of-experts-diffusion-transform]]
