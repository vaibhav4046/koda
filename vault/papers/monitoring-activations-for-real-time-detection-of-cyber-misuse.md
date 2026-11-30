---
title: "Monitoring Activations for Real-Time Detection of Cyber Misuse"
authors: ["Carlo Alfano","Adam Stein","Neil Gollapudi","David Renardy","Nick Fram"]
publishedAt: "2026-11-27"
source: "huggingface"
tags: []
status: "unread"
url: "https://huggingface.co/papers/2611.37857"
doi: null
arxivId: "2611.37857"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.805
filedAt: "2026-11-30T15:50:47.876Z"
summary: "Iris Cyber Probe (ICP) is a tiny recurrent classifier that monitors LLM activations per token, achieving 93.1% detection of harmful cyber‑misuse while adding only 0.6% latency."
---
# Monitoring Activations for Real-Time Detection of Cyber Misuse

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.37857

## TL;DR
Iris Cyber Probe (ICP) is a tiny recurrent classifier that monitors LLM activations per token, achieving 93.1% detection of harmful cyber‑misuse while adding only 0.6% latency.

## Key claims
- 93.1% detection recall vs 72.7% for Kimi K3 text monitor
- ≤5% false‑positive rate on benign validation traces
- 0.6% throughput drop with 64 concurrent users on an extra GPU

## Method
ICP reads activation vectors from Beam‑501B‑A23B at each token and is trained on >1 M labeled chunks of red‑team and vendor traces using a recurrent sequence model.

## Limitations
Performance is evaluated only on synthetic/partner data and may not generalize to unseen attack patterns.

## Why it matters to you
It shows students how lightweight activation‑based monitoring can reliably catch cyber‑misuse with minimal overhead, a key step toward safe deployment of powerful LLMs.

## Related
- [[evomemstate-evolving-memory-state-for-personal-agents]]
- [[residual-guidance-for-real-time-interactive-video-generation]]
- [[kvtuner-sensitivity-aware-layer-wise-mixed-precision-kv-cache-qu]]
