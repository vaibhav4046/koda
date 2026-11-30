---
title: "What Is Redundant at High Resolution? Efficient Attention and Feed-Forward Design for All-in-One Image Restoration"
authors: ["Dongheon Lee","DongJae Lee","Sewhan Chun","Chanseul Cho","Youngwook Kim","Youngmin Ro","Yonghyun Jeong"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["memory","all-in-one image restoration (aio-ir)","multi-scale architectures","high-resolution (hr) processing","self-attention","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.33636"
doi: null
arxivId: "2611.33636"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.745Z"
summary: "Multi-scale architectures are widely adopted in all-in-one image restoration (AIO-IR) to capture larger-scale context at low-resolution stages and refine details at high-resolution (HR) stages."
---
# What Is Redundant at High Resolution? Efficient Attention and Feed-Forward Design for All-in-One Image Restoration

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.33636

## TL;DR
Multi-scale architectures are widely adopted in all-in-one image restoration (AIO-IR) to capture larger-scale context at low-resolution stages and refine details at high-resolution (HR) stages.

## Key claims
- Combining these designs, HiGLR achieves state-of-the-art performance while delivering up to a 4.
- 24times inference speedup over existing methods.

## Method
To address this challenge, we propose High-resolution Global-Local Restoration (HiGLR), an efficient multi-scale AIO-IR network grounded in an analysis of spatial redundancy in self-attention and convolutional feed-forward networks (ConvFFNs).

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[memgpt]]
- [[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]]
