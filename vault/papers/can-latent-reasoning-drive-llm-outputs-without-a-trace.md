---
title: "Can Latent Reasoning Drive LLM Outputs Without a Trace?"
authors: ["Tomer Ashuach","Zorik Gekhman","Avi Caciularu","Ori Ram","Jonathan Herzig"]
publishedAt: "2026-11-23"
source: "huggingface"
tags: ["reasoning","large language models (llms)","chain-of-thought (cot) reasoning","transformers","complete latent reasoning (clr)","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.31015"
doi: null
arxivId: "2611.31015"
validFrom: "2026-11-23"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.534Z"
summary: "LLMs typically solve complex tasks with chain-of-thought (CoT) reasoning, which is also the main tool for monitoring them for misaligned behavior."
---
# Can Latent Reasoning Drive LLM Outputs Without a Trace?

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.31015

## TL;DR
LLMs typically solve complex tasks with chain-of-thought (CoT) reasoning, which is also the main tool for monitoring them for misaligned behavior.

## Key claims
- First, we show that a simple auxiliary loss allows models to solve a multi-step task latently at least 5x deeper than previously reported.

## Method
Then, in two common tasks, decision-making and code generation, we train a model to pursue such a hidden objective, which decides a loan or plants a vulnerability.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[attention-is-all-you-need]]
- [[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]]
