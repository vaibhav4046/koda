---
title: "DMTP: A Better First Token for Block Drafting via MTP"
authors: ["Yuhao Shen","Jianuo Huang","Yi Zhang","Yang Xu","Hao Yu","Xin Wang","Yucheng Li","Huiqiang Jiang","Xi Lin","Di Liu","Jun Zhang","Tianyu Liu"]
publishedAt: "2026-11-27"
source: "huggingface"
tags: ["speculative decoding","large language model inference","parallel block drafters","dflash"]
status: "unread"
url: "https://huggingface.co/papers/2611.37561"
doi: null
arxivId: "2611.37561"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.916
filedAt: "2026-11-30T12:46:19.047Z"
summary: "Speculative decoding accelerates Large Language Model (LLM) inference by verifying lightweight draft proposals in parallel."
---
# DMTP: A Better First Token for Block Drafting via MTP

> Filed by KODA (extractive) from huggingface - https://huggingface.co/papers/2611.37561

## TL;DR
Speculative decoding accelerates Large Language Model (LLM) inference by verifying lightweight draft proposals in parallel.

## Key claims
- Across short- and long-context benchmarks on Qwen3.
- 6-27B, Qwen3.
- 6-35B-A3B, and Qwen3.

## Method
To address these limitations, we introduce DMTP, a cooperative speculative decoding framework where native MTP initiates each block and DFlash generates the remaining continuation in parallel.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in long-context, rag, attention.

## Related
- [[self-rag]]
- [[lost-in-the-middle]]
- [[attention-is-all-you-need]]
