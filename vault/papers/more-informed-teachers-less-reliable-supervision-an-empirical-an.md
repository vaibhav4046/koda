---
title: "More Informed Teachers, Less Reliable Supervision: An Empirical Analysis of Privileged On-Policy Distillation for Retrieval-Augmented Generation"
authors: ["Shaoping Huang","Chenhui Hu","Zhuoran Jin","Jiachun Li","Chenhao Yuan","Tianyi Men","Shizhu He","Jun Zhao"]
publishedAt: "2026-11-27"
source: "huggingface"
tags: ["retrieval-augmented generation","on-policy distillation","privileged opd","supervised fine-tuning","student","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.36826"
doi: null
arxivId: "2611.36826"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.429Z"
summary: "On-policy distillation (OPD) trains a student by asking a teacher to score the student's own generated response."
---
# More Informed Teachers, Less Reliable Supervision: An Empirical Analysis of Privileged On-Policy Distillation for Retrieval-Augmented Generation

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.36826

## TL;DR
On-policy distillation (OPD) trains a student by asking a teacher to score the student's own generated response.

## Key claims
- Across three complete development sets and three seeds, adding gold evidence does not reliably improve OPD; on HotpotQA, it reduces F1 by 2.
- 05 under otherwise matched conditions.
- Matching the answer sequence scored by OPD and supervised fine-tuning contracts 93.

## Method
Privileged OPD additionally gives the teacher gold answers or supporting evidence, with the natural expectation that more information yields better supervision.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[privacy-aware-adaptive-client-selection-for-federated-retrieval]]
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
