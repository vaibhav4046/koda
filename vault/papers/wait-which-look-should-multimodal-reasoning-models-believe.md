---
title: "Wait, Which Look Should Multimodal Reasoning Models Believe?"
authors: ["Li Ma","Yan Zhuang","Jiawen Deng","Fuji Ren"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.cv"]
status: "unread"
url: "https://arxiv.org/abs/2611.37695"
doi: null
arxivId: "2611.37695"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.739
filedAt: "2026-11-30T14:22:57.644Z"
summary: "Multimodal reasoning models often rely on their latest visual clue, even if earlier clues are correct, but a post‑hoc conflict detector (PINC) that flags contradictory clues and prompts further reasoning improves accuracy."
---
# Wait, Which Look Should Multimodal Reasoning Models Believe?

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37695

## TL;DR
Multimodal reasoning models often rely on their latest visual clue, even if earlier clues are correct, but a post‑hoc conflict detector (PINC) that flags contradictory clues and prompts further reasoning improves accuracy.

## Key claims
- Later looks are no more accurate than earlier ones
- Final answers follow the most recent clue even when wrong
- PINC improves accuracy on both conflict and non‑conflict samples without changing the base model

## Method
PINC examines the generated reasoning trace for textual contradictions using a detector trained on synthetic traces, then asks the model to continue reasoning to a new answer if a conflict is found.

## Limitations
The conflict detector relies solely on text and may miss visual inconsistencies not reflected in the trace.

## Why it matters to you
Understanding and fixing this bias helps students build more reliable multimodal AI systems that reason correctly from images.

## Related
- [[delegate-or-pay-llm-agents-navigating-knowledge-graphs-with-deci]]
- [[recon-toward-balanced-learning-under-inter-context-and-context-m]]
- [[relay-readout-driven-early-stopping-and-visual-relay-for-multimo]]
