---
title: "KVAE-3.0: Extending Tokenizers Capabilities with Latent Alignment"
authors: ["Ivan Kirillov","Denis Parkhomenko","Andrey Shutkin","Kirill Chernyshev","David Chikovani","Kirill Malakhov","Azat Saginbaev","Alexander Ivanov","Ivan Mikheev","Egor Silvestrov","Valeria Kobenko","Ilya Vasiliev"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: []
status: "unread"
url: "https://huggingface.co/papers/2611.36545"
doi: null
arxivId: "2611.36545"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.927
filedAt: "2026-11-30T12:54:46.142Z"
summary: "KVAE-3.0 introduces tokenizers for audio, image, and video that produce compact latent spaces and achieve higher quality generation than existing VAEs."
---
# KVAE-3.0: Extending Tokenizers Capabilities with Latent Alignment

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.36545

## TL;DR
KVAE-3.0 introduces tokenizers for audio, image, and video that produce compact latent spaces and achieve higher quality generation than existing VAEs.

## Key claims
- KVAE-Audio-Stereo (48 kHz) runs at 50 Hz latent rate and wins >70% of quality comparisons vs Stable Audio 3 and LTX‑2.5
- KVAE-2D-3.0 matches FLUX.2‑VAE latent size but attains higher PSNR/SSIM and faster FID convergence
- KVAE-3D-3.0 compresses video frames 32× spatially and 4× temporally, beating MiniMax‑H3 in human preference tests

## Method
The authors train variational autoencoders for each modality, optimizing for compact latent representations that retain distributional features and are suitable for diffusion‑based denoising, then evaluate reconstruction and generation quality against strong baselines.

## Limitations
Evaluations are limited to comparisons with a few open‑source baselines and lack extensive ablation or real‑world deployment studies.

## Why it matters to you
Understanding how to build efficient, high‑quality latent tokenizers helps students develop better multimodal generation pipelines, especially when working with audio, images, or video.

## Related
- [[lost-in-the-middle]]
- [[ree-a-scientific-research-entrance-exam-for-ai-agents]]
- [[dmtp-a-better-first-token-for-block-drafting-via-mtp]]
