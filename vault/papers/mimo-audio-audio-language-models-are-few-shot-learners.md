---
title: "MiMo-Audio: Audio Language Models are Few-Shot Learners"
authors: ["Xiaomi LLM-Core Team",":","Dong Zhang","Gang Wang","Jinlong Xue","Kai Fang","Liang Zhao","Rui Ma","Shuhuai Ren","Shuo Liu","Tao Guo","Weiji Zhuang"]
publishedAt: "2025-12-29"
source: "arxiv"
tags: ["cs.cl","cs.sd","eess.as"]
status: "unread"
url: "https://arxiv.org/abs/2512.23808"
doi: null
arxivId: "2512.23808"
validFrom: "2025-12-29"
validUntil: null
supersedes: null
noveltyDelta: 0.671
filedAt: "2026-11-30T15:25:41.507Z"
summary: "MiMo-Audio scales pretraining to >100 million hours, enabling few-shot audio task learning and achieving open-source SOTA on multiple audio understanding and generation benchmarks."
---
# MiMo-Audio: Audio Language Models are Few-Shot Learners

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2512.23808

## TL;DR
MiMo-Audio scales pretraining to >100 million hours, enabling few-shot audio task learning and achieving open-source SOTA on multiple audio understanding and generation benchmarks.

## Key claims
- MiMo-Audio-7B-Base reaches SOTA among open-source models on speech intelligence and audio understanding benchmarks
- MiMo-Audio-7B-Instruct attains open-source SOTA on MMSU, MMAU, MMAR, MMAU‑Pro and spoken dialogue benchmarks
- Pretraining data exceeds one hundred million hours, leading to emergent few-shot capabilities

## Method
The authors pretrain a 7‑billion‑parameter audio language model on >100 M hours of audio, then fine‑tune with a curated instruction‑tuning corpus and add reasoning mechanisms for both understanding and generation tasks.

## Limitations
Performance is reported only against open‑source baselines; closed‑source comparisons are indirect.

## Why it matters to you
It shows that massive audio pretraining can yield versatile, few‑shot models, offering students a powerful, openly available tool for research across speech and audio generation tasks.

## Related
- [[language-models-are-few-shot-learners-for-prognostic-prediction]]
- [[semantic-sound-separation-with-latent-mixture-invariant-training]]
- [[envisioning-agentic-robotics-a-new-era-of-robotic-systems]]
