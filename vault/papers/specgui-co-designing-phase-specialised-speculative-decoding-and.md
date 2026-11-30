---
title: "SpecGUI: Co-Designing Phase-Specialised Speculative Decoding and Visual Token Pruning for Efficient GUI Agents"
authors: ["Guanxi Lu","Young D. Kwon","Miles Williams","Stylianos I. Venieris"]
publishedAt: "2026-11-26"
source: "arxiv"
tags: ["cs.ai"]
status: "unread"
url: "https://arxiv.org/abs/2611.36290"
doi: null
arxivId: "2611.36290"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.714
filedAt: "2026-11-30T14:12:49.693Z"
summary: "SpecGUI speeds up VLM-based GUI agents by using phase-specialised speculative decoding and drafter‑guided visual token pruning, achieving up to 3.35× faster decoding while keeping accuracy high."
---
# SpecGUI: Co-Designing Phase-Specialised Speculative Decoding and Visual Token Pruning for Efficient GUI Agents

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.36290

## TL;DR
SpecGUI speeds up VLM-based GUI agents by using phase-specialised speculative decoding and drafter‑guided visual token pruning, achieving up to 3.35× faster decoding while keeping accuracy high.

## Key claims
- 3.35× decoding speedup over autoregressive baselines
- 90% of historical visual tokens pruned
- 96.8% of baseline accuracy retained on average

## Method
It combines Survival‑Guided Hybrid Drafting for the open‑ended reasoning phase with Schema‑Constrained Decoding for the short action phase, and uses drafter attention to prune historical screenshots.

## Limitations
The approach relies on the availability of effective drafter models and may not generalize to all GUI tasks.

## Why it matters to you
It shows students how speculative decoding and attention‑guided token pruning can dramatically cut inference cost for multimodal AI systems.

## Related
- [[dmtp-a-better-first-token-for-block-drafting-via-mtp]]
- [[gui-jev-grounded-action-selection-for-fast-gui-automation]]
- [[rethinking-retrieval-in-the-long-context-era-training-free-seman]]
