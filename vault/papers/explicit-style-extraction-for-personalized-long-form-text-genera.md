---
title: "Explicit Style Extraction for Personalized Long-Form Text Generation"
authors: ["Jenitha Reddy Patel","Sameeksha Kini","Amulya Rayasam","Anisa Dye","Abhinav Sharma","Sai Karthik Navuluru","Bo Ni","Li Li","Junda Wu","Tong Yu","Nedim Lipka","Xiaolei Huang"]
publishedAt: "2026-11-20"
source: "huggingface"
tags: ["retrieval-augmented generation","language model","prompt","inference-time method","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.27211"
doi: null
arxivId: "2611.27211"
validFrom: "2026-11-20"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.614Z"
summary: "Personalized long-form generation asks a language model to write new text the way a specific user would."
---
# Explicit Style Extraction for Personalized Long-Form Text Generation

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.27211

## TL;DR
Personalized long-form generation asks a language model to write new text the way a specific user would.

## Key claims
- We introduce StylePrism, a taxonomy of 28 stylistic aspects in seven categories, and SP-Refine, an inference-time method that makes style extraction an explicit step: the model first fills StylePrism with the user's patterns, quoted evidence, and habits to avoid, then drafts from the user's samples and revises the draft twice against this profile, guided by its own style scores.
- On the three long-form tasks of LongLaMP with three LLMs, SP-Refine outperforms LongLaMP's retrieval-augmented baseline in 25 of 27 ROUGE and METEOR comparisons, by 10.
- 2% on average and by up to 35.

## Method
We introduce StylePrism, a taxonomy of 28 stylistic aspects in seven categories, and SP-Refine, an inference-time method that makes style extraction an explicit step: the model first fills StylePrism with the user's patterns, quoted evidence, and habits to avoid, then drafts from the user's samples and revises the draft twice against this profile, guided by its own style scores.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
