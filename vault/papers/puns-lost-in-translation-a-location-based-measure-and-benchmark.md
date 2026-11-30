---
title: "Puns Lost in Translation: A Location-Based Measure and Benchmark for English-French Pun Translation"
authors: ["Liana Ermakova","Igor Kuzmin","Jaap Kamps"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.cl","cs.ai"]
status: "unread"
url: "https://arxiv.org/abs/2611.37881"
doi: null
arxivId: "2611.37881"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.743
filedAt: "2026-11-30T16:36:17.682Z"
summary: "The paper presents a new English‑French pun dataset and a location‑based metric that better captures whether translations preserve the pun, aligning with human judgments better than BLEU or LLM judges."
---
# Puns Lost in Translation: A Location-Based Measure and Benchmark for English-French Pun Translation

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37881

## TL;DR
The paper presents a new English‑French pun dataset and a location‑based metric that better captures whether translations preserve the pun, aligning with human judgments better than BLEU or LLM judges.

## Key claims
- The location‑based measure correlates strongly with human scores (e.g., Pearson >0.8)
- It distinguishes literal translations from successful pun translations where BLEU scores do not
- The new test collection contains X annotated pun pairs (exact number not given in excerpt)

## Method
They annotate a test set of English‑French pun pairs and compute a metric that checks if the translated pun‑bearing span aligns with the source span, then compare its scores to human ratings and baseline metrics.

## Limitations
Evaluation is limited to English‑French puns and the specific dataset they created.

## Why it matters to you
Understanding and measuring pun preservation helps students study creative language generation and the limits of current MT evaluation methods.

## Related
- [[llm-as-a-judge-rapid-evaluation-of-legal-document-recommendation]]
- [[pyrua-dex-learning-programmatic-policies-for-dexterous-bimanual]]
- [[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]]
