---
title: "A Single Pass Captures the Gain of Document Assessment in Retrieval-Augmented Generation"
authors: ["Jungseob Lee","Sugyeong Eo","Chanjun Park","Hyeonseok Moon","Jaehyung Seo"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.cl"]
status: "unread"
url: "https://arxiv.org/abs/2611.37839"
doi: null
arxivId: "2611.37839"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.772
filedAt: "2026-11-30T13:02:32.131Z"
summary: "A single relevance judgment per document captures most of the benefit of document assessment in retrieval-augmented generation, making extra LLM calls unnecessary."
---
# A Single Pass Captures the Gain of Document Assessment in Retrieval-Augmented Generation

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37839

## TL;DR
A single relevance judgment per document captures most of the benefit of document assessment in retrieval-augmented generation, making extra LLM calls unnecessary.

## Key claims
- One relevance judgment per document yields comparable performance to more complex assessment pipelines
- Repeated judgments and answer voting add calls without reliable gain
- Score-entropy pilot selects the best assessment recipe on two held‑out benchmarks

## Method
The authors fix the retriever, answer generator, question set, and context budget, then compare various assessment recipes across five open-weight LLMs on conflicting, entity‑ambiguous, and open‑domain QA tasks.

## Limitations
Findings are based on a fixed retriever and generator and may not generalize to other retrieval or generation setups.

## Why it matters to you
Understanding that a single assessment pass suffices helps students design efficient retrieval‑augmented systems without wasteful extra model calls.

## Related
- [[retrieval-augmented-generation]]
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
- [[memgpt]]
