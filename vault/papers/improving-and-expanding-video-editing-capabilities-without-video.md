---
title: "Improving and Expanding Video Editing Capabilities Without Videos"
authors: ["Ji Xie","Yanhao Jia","Xiangpeng Yang","Martin Q. Ma","Sihan Xu","Erik Cambria","Louis-Philippe Morency"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["retrieval-augmented generation","image-to-video transfer (i2vt)","pretrained video editors","image editor","post-training","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34941"
doi: null
arxivId: "2611.34941"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.531Z"
summary: "Image editing models can follow a wide range of instructions, but video editing models still lag behind, limited in part by the difficulty of collecting paired source and edited videos."
---
# Improving and Expanding Video Editing Capabilities Without Videos

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34941

## TL;DR
Image editing models can follow a wide range of instructions, but video editing models still lag behind, limited in part by the difficulty of collecting paired source and edited videos.

## Key claims
- We introduce Image-to-Video Transfer (I2VT), which improves pretrained video editors and expands them to new editing tasks using an image editor.
- Although the video editor sees only single images during training, at test time it applies the improved and expanded capabilities to whole video clips while preserving temporal consistency.
- Our experiments across three different video editors show that I2VT improves existing editing capabilities and expands them to new tasks, and our models achieve state-of-the-art (SOTA) performance on both OpenVE-Bench and OpenVE++.

## Method
We introduce Image-to-Video Transfer (I2VT), which improves pretrained video editors and expands them to new editing tasks using an image editor.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
