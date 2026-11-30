---
title: "Effects of Structural Reward Shaping on Biophysical Properties in RL-Trained Plasmid Generators"
authors: ["McClain Thiel","Angus G. Cunningham","Chris P. Barnes"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["supervised fine-tuning (sft)","reinforcement learning (rl) post-training","foundation model","plasmidgpt"]
status: "unread"
url: "https://huggingface.co/papers/2611.36185"
doi: null
arxivId: "2611.36185"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.802
filedAt: "2026-11-30T13:02:13.623Z"
summary: "RL fine‑tuning of PlasmidGPT using a biologically‑motivated reward boosts quality‑control pass rate to 71.6%, far above the pretrained (4.3%) and SFT (11.0%) baselines."
---
# Effects of Structural Reward Shaping on Biophysical Properties in RL-Trained Plasmid Generators

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.36185

## TL;DR
RL fine‑tuning of PlasmidGPT using a biologically‑motivated reward boosts quality‑control pass rate to 71.6%, far above the pretrained (4.3%) and SFT (11.0%) baselines.

## Key claims
- RL achieves 71.6% QC pass rate vs 4.3% baseline and 11.0% SFT
- Cassette arrangement bonus is the key reward component in a five‑model ablation
- RL improves per‑token log‑likelihood by +0.83 nats on 29 held‑out plasmids

## Method
The authors apply Group Relative Policy Optimization with a reward that encodes functional annotations, length limits, and repeat penalties, and compare it to supervised fine‑tuning and rejection‑sampling baselines.

## Limitations
Results are limited to the specific plasmid generation task and may not generalize to other biological sequence domains.

## Why it matters to you
Understanding how RL shaping can dramatically improve synthetic DNA design helps students learn advanced generative modeling techniques for bio‑engineering applications.

## Related
- [[g-skill-graph-grounded-skill-evolution-for-agentic-reinforcement]]
- [[ca-rag-constraint-aligned-retrieval-for-structurally-faithful-lo]]
- [[retrieval-augmented-generation]]
