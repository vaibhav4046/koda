---
title: "AliceAI-Foundation-80B-A3B-Base"
authors: ["Nikolay Skachkov","Ekaterina Redina","Maksim Konoplev","Evgenii Uskov","Veronika Zykova","Ivan Tsarikov","Artemii Zakharov","Mariia Godunova","Dmitrii Lunin","Maria Nikiforova","Valerii Levanov","Anton Kalsin"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["mixture-of-experts language model","active parameters per token","kimi delta attention","full attention"]
status: "unread"
url: "https://huggingface.co/papers/2611.34529"
doi: null
arxivId: "2611.34529"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 0.672
filedAt: "2026-11-30T14:58:05.241Z"
summary: "AliceAI-Foundation-80B-A3B-Base is an 80B‑parameter mixture‑of‑experts model with ~3B active parameters that achieves state‑of‑the‑art zero‑shot reasoning and Russian factual benchmarks, outperforming larger models."
---
# AliceAI-Foundation-80B-A3B-Base

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.34529

## TL;DR
AliceAI-Foundation-80B-A3B-Base is an 80B‑parameter mixture‑of‑experts model with ~3B active parameters that achieves state‑of‑the‑art zero‑shot reasoning and Russian factual benchmarks, outperforming larger models.

## Key claims
- 88.7% pass@8 on IMO-AnswerBench
- 86.5% accuracy on WikiWebFacts vs 83.2% for DeepSeek‑V4‑Flash‑Base
- 17.5 trillion tokens used for pretraining

## Method
Trained from scratch with Kimi Delta Attention, full attention, Attention Residuals and Muon optimizer, using a 17.5 trillion‑token corpus plus staged context‑extension and reasoning/agentic phases, plus an auxiliary MoE loss for stability.

## Limitations
Held‑out training loss proved a poor predictor of downstream performance, requiring extra auxiliary loss and extensive ablations.

## Why it matters to you
It shows that a relatively small active‑parameter budget can match or beat much larger models, offering students a concrete example of efficient MoE design for language, reasoning, and multilingual tasks.

## Related
- [[clover-35b-a3b-preview-technical-report]]
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]]
- [[what-a-forecasting-leaderboard-can-establish-resolution-reportin]]
