---
title: "MediaStormBench-CameraLog: Can Multimodal Models Identify a Camera's Log Curve?"
authors: ["Ming Ma","Wenhao Hu","Qichao Wang","Yuhao Wang","Junpeng Zhao","Qiyi Wang","Fangrui Zhang","Zhiqian Lai","Shanxin Guan","Haoyi Pei","Hongan Chen","Rui Gong"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["retrieval-augmented generation","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.32172"
doi: null
arxivId: "2611.32172"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.653Z"
summary: "MediaStormBench is a multimodal benchmark for real-world film and television production, with each subset drawn from MediaStorm's day-to-day work."
---
# MediaStormBench-CameraLog: Can Multimodal Models Identify a Camera's Log Curve?

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.32172

## TL;DR
MediaStormBench is a multimodal benchmark for real-world film and television production, with each subset drawn from MediaStorm's day-to-day work.

## Key claims
- Across 11 models, real-footage accuracy barely exceeds always guessing the most frequent curve; when the correct option is removed, models almost never abstain, revealing heavy reliance on scene and brand priors.
- Supplying the vendor specification sharply improves recognition on calibrated charts but hardly helps on natural images without a photometric reference, exposing a gap between reading a specification and measuring pixels.

## Method
We release its first subset, MediaStormBench-CameraLog (CameraLogBench), on a common foundational task in footage ingest and initial color grading: identifying the Log curve of a clip without metadata.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
