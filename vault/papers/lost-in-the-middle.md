---
title: "Lost in the Middle: How Language Models Use Long Contexts"
authors: ["Nelson F. Liu","Kevin Lin","John Hewitt","Ashwin Paranjape","Michele Bevilacqua","Fabio Petroni","Percy Liang"]
publishedAt: "2023-07-06"
source: "arxiv"
tags: ["long-context","evaluation","rag"]
status: "unread"
url: "https://arxiv.org/abs/2307.03172"
doi: null
arxivId: "2307.03172"
validFrom: "2023-07-06"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T12:46:16.141Z"
summary: "Language models use information best when it sits at the start or end of the context and worst when it is in the middle."
---
# Lost in the Middle: How Language Models Use Long Contexts

## TL;DR
Language models use information best when it sits at the start or end of the context and worst when it is in the middle.

## Key claims
- Accuracy follows a U-shaped curve over the position of the relevant document in multi-document QA.
- Performance can drop below the closed-book baseline when the answer is buried mid-context.
- Extended-context models are not necessarily better at using their context.

## Method
Controlled multi-document question answering and synthetic key-value retrieval while moving the relevant item through the input.

## Limitations
Evaluates a fixed set of 2023 models; newer long-context training may change the curve.

## Why it matters to you
Stuffing more chunks into a prompt is not free, which is why KODA packs a small, salient context instead (see [[longllmlingua]]).

## Related
- [[longllmlingua]]
- [[retrieval-augmented-generation]]
- [[memgpt]]
