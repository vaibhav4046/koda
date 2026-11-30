---
title: "Iris Content Guard: Conversation Review at Scale"
authors: ["Anaelia Ovalle","Drew Proud","Mart Bakler","Christopher Grimm","Shomik Jain","Ben Batten","Nick Fram"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["mixture-of-experts language model","pruning","fine-tuning","soft targets"]
status: "unread"
url: "https://huggingface.co/papers/2611.36611"
doi: null
arxivId: "2611.36611"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.706
filedAt: "2026-11-30T15:50:46.761Z"
summary: "Iris Content Guard is a lightweight, open-weight safety classifier that scores user requests and assistant responses across 14 harm categories in one forward pass, achieving ~89% F1 while using far less compute than alternatives."
---
# Iris Content Guard: Conversation Review at Scale

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.36611

## TL;DR
Iris Content Guard is a lightweight, open-weight safety classifier that scores user requests and assistant responses across 14 harm categories in one forward pass, achieving ~89% F1 while using far less compute than alternatives.

## Key claims
- 88.8% F1 on requests and 89.0% F1 on responses
- 78.6% of harmful requests and 93.2% of harmful responses caught at ≤5% safe‑item flag rate
- 2–14× less compute per item than competing models

## Method
ICG is built by pruning a 28.7B‑parameter mixture‑of‑experts model to 18 layers (3.2B active per token) and fine‑tuning on labeled data plus teacher‑distilled soft targets, outputting continuous scores for 14 categories in a single pass.

## Limitations
It relies on a fixed policy learned during training and cannot adapt to new policy changes without retraining.

## Why it matters to you
For students studying language models, safety, and efficient inference, ICG shows how pruning and distillation can create fast, high‑performing classifiers without costly prompting.

## Related
- [[aliceai-foundation-80b-a3b-base]]
- [[wemm-ecom-advancing-multimodal-content-understanding-for-wechat]]
- [[clover-35b-a3b-preview-technical-report]]
