---
title: "LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression"
authors: ["Huiqiang Jiang","Qianhui Wu","Xufang Luo","Dongsheng Li","Chin-Yew Lin","Yuqing Yang","Lili Qiu"]
publishedAt: "2023-10-10"
source: "arxiv"
tags: ["prompt-compression","long-context","efficiency"]
status: "unread"
url: "https://arxiv.org/abs/2310.06839"
doi: null
arxivId: "2310.06839"
validFrom: "2023-10-10"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T12:46:16.141Z"
summary: "Question-aware prompt compression that keeps the tokens relevant to the question and reorders documents so key evidence is not lost in the middle."
---
# LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression

## TL;DR
Question-aware prompt compression that keeps the tokens relevant to the question and reorders documents so key evidence is not lost in the middle.

## Key claims
- Improves NaturalQuestions accuracy by up to 21.4% with about 4x fewer tokens on GPT-3.5-Turbo.
- Compression reduces end-to-end latency and API cost in long-context scenarios.
- Document reordering mitigates the position bias reported in Lost in the Middle.

## Method
Coarse-to-fine, question-conditioned perplexity scoring at document and token level, dynamic compression ratios and subsequence recovery.

## Limitations
Needs a small scoring LM at inference time; aggressive ratios can drop rare entities.

## Why it matters to you
KODA's funnel follows the same idea with cheap BM25 and salience packing, and measures recoverability so entities are not silently dropped.

## Related
- [[lost-in-the-middle]]
- [[memgpt]]
