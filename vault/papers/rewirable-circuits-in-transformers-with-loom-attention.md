---
title: "Rewirable Circuits in Transformers with Loom Attention"
authors: ["Da Xiao","Qingye Meng","Shengping Li","Xingyuan Yuan"]
publishedAt: "2026-11-23"
source: "huggingface"
tags: ["memory","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.30634"
doi: null
arxivId: "2611.30634"
validFrom: "2026-11-23"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.520Z"
summary: "We propose loom attention, which allows a Transformer to dynamically rewire its circuits at every token by interweaving a head's vertical attention over the outputs of earlier heads (to obtain its query, key and value) with its horizontal attention over tokens."
---
# Rewirable Circuits in Transformers with Loom Attention

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.30634

## TL;DR
We propose loom attention, which allows a Transformer to dynamically rewire its circuits at every token by interweaving a head's vertical attention over the outputs of earlier heads (to obtain its query, key and value) with its horizontal attention over tokens.

## Key claims
- Across model sizes and training token budgets in language modeling and downstream tasks, LoomFormer matches Transformers trained with over 3x compute and recent residual-stream baselines (HC/mHC, MUDDFormer, AttnRes) trained with ~1.
- 7-2.
- 8x.

## Method
We propose loom attention, which allows a Transformer to dynamically rewire its circuits at every token by interweaving a head's vertical attention over the outputs of earlier heads (to obtain its query, key and value) with its horizontal attention over tokens.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[memgpt]]
- [[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]]
