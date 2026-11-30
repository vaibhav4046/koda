---
title: "ProxyGenBench: Benchmarking Proxy-Guided Video Generation"
authors: ["Zhenchen Tang","Haolin Lu","Songlin Yang","Xiaotong Zhao","Ran Zhang","Bo Peng","Shuai Li","Haotian Fan","Haobin Zhong","Yanni Zhang","Songlian Li","Ning Zhang"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["retrieval-augmented generation","video generators","structural proxies","animated 3d blockouts","proxy-guided generation","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34457"
doi: null
arxivId: "2611.34457"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.470Z"
summary: "Recent video generators produce realistic videos, yet controlling how scenes unfold remains challenging."
---
# ProxyGenBench: Benchmarking Proxy-Guided Video Generation

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34457

## TL;DR
Recent video generators produce realistic videos, yet controlling how scenes unfold remains challenging.

## Key claims
- Structural proxies, such as animated 3D blockouts, guide generation by specifying scene layout, motion, camera behavior, and event order.
- We introduce ProxyGenBench to study these interacting requirements, with 312 evaluation cases from 60 scenes across three scene tasks and controlled variations in proxy fidelity, text detail, and multimodal inputs.
- Experiments show that proxies improve spatiotemporal control, but greater proxy detail can coincide with poorer completion, while strong structural adherence does not ensure correct binding.

## Method
We introduce ProxyGenBench to study these interacting requirements, with 312 evaluation cases from 60 scenes across three scene tasks and controlled variations in proxy fidelity, text detail, and multimodal inputs.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
