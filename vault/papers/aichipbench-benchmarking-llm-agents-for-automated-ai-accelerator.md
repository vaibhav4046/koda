---
title: "AIChipBench: Benchmarking LLM Agents for Automated AI Accelerator Design"
authors: ["Guangyuan Wang","Chengran Li","Minchen Luo","Jichen Feng","Mengdi Wang","Yifan Zhang"]
publishedAt: "2026-11-24"
source: "huggingface"
tags: ["llm agents","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.33093"
doi: null
arxivId: "2611.33093"
validFrom: "2026-11-24"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.827Z"
summary: "A language-model decoder carries state between decoding steps, and in hardware a wrong state update can leave the current token correct and corrupt the output several tokens later, so a design can pass output tests and still be wrong."
---
# AIChipBench: Benchmarking LLM Agents for Automated AI Accelerator Design

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.33093

## TL;DR
A language-model decoder carries state between decoding steps, and in hardware a wrong state update can leave the current token correct and corrupt the output several tokens later, so a design can pass output tests and still be wrong.

## Key claims
- Agents implement quantized Qwen3.
- 5, Gemma 3, Gemma 4, and Llama 3.
- 2 decoders in synthesizable register-transfer-level (RTL) code against an executable integer reference that specifies the outputs and the stored state at every decoding step.

## Method
AIChipBench asks what LLM coding agents need to build such hardware correctly.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[dont-just-trust-your-memory-evidence-linked-memory-reduces-memor]]
- [[mirix-20-multi-agent-memory-system]]
