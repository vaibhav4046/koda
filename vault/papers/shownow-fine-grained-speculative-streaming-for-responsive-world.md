---
title: "ShowNow: Fine-Grained Speculative Streaming for Responsive World Models"
authors: ["Yiren Song","Guian Fang","Mike Zheng Shou"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["retrieval-augmented generation","interactive world models","video generation","speculative streaming","action-conditioned futures","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34693"
doi: null
arxivId: "2611.34693"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.522Z"
summary: "Interactive world models must generate video continuously while responding promptly to user actions."
---
# ShowNow: Fine-Grained Speculative Streaming for Responsive World Models

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34693

## TL;DR
Interactive world models must generate video continuously while responding promptly to user actions.

## Key claims
- On a single H100, our 5B model sustains 480p generation at 16 fps with eight prepared futures.
- In ViZDoom, the complete ShowNow deployment reduces median input-to-display latency from 620 to 208 ms relative to the native-block SolarWM-FT deployment.
- Matched-policy experiments reduce restart empty ticks from 1.

## Method
We introduce ShowNow, a fine-grained speculative streaming framework that uses computation available during playback to prepare action-conditioned futures before input arrives.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
