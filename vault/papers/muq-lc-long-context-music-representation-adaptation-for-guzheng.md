---
title: "MuQ-LC: Long-Context Music Representation Adaptation for Guzheng Playing Technique Detection"
authors: ["Youwei Feng","Haoxuan Liu","Yinquan Chen"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.sd","cs.mm"]
status: "unread"
url: "https://arxiv.org/abs/2611.37483"
doi: null
arxivId: "2611.37483"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.769
filedAt: "2026-11-30T14:00:14.110Z"
summary: "MuQ-LC adapts a pretrained MuQ encoder with longer, overlapping context and a separate onset head to improve guzheng technique detection, raising frame macro-F1 to 88.11% and event macro-F1 to 81.06%."
---
# MuQ-LC: Long-Context Music Representation Adaptation for Guzheng Playing Technique Detection

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37483

## TL;DR
MuQ-LC adapts a pretrained MuQ encoder with longer, overlapping context and a separate onset head to improve guzheng technique detection, raising frame macro-F1 to 88.11% and event macro-F1 to 81.06%.

## Key claims
- Increasing context from 3 s to 18 s boosts frame macro-F1 from 82.89% to 88.11%
- Decoupled onset learning lifts event macro-F1 from 79.18% to 81.06%
- System outperforms prior work by 3.61 points (frame) and 4.96 points (event)

## Method
The model concatenates short‑segment representations to extend context, aggregates overlapping predictions in logit space, and adds a class‑agnostic technique‑onset head trained separately.

## Limitations
Performance gains are demonstrated only on the Guzheng Tech99 dataset and may not generalize to other instruments.

## Why it matters to you
Understanding how long‑range context and dedicated onset modeling improve fine‑grained music analysis helps students explore advanced AI techniques for audio and music signal processing.

## Related
- [[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]]
- [[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]]
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]]
