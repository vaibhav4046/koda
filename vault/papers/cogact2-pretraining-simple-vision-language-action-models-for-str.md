---
title: "CogACT2: Pretraining Simple Vision-Language-Action Models for Strong and Generalizable Robotic Manipulation"
authors: ["Yaobo Liang","Lin Luo","Chengtang Yao","Zhenhua Liu","Xi Chen","Sicheng Xu","Xingyuming Liu","Qingwen Yang","Huizhi Liang","Lingyu Kong","Zili Lin","Huanshuo Dong"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.ro","cs.ai","cs.cv","cs.lg"]
status: "unread"
url: "https://arxiv.org/abs/2611.37948"
doi: null
arxivId: "2611.37948"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.633
filedAt: "2026-11-30T16:12:26.033Z"
summary: "CogACT2 is a simple 2.4 B‑parameter vision‑language‑action model that, with extensive pretraining and the ImageAct supervision technique, outperforms many state‑of‑the‑art models on simulation benchmarks and three real‑robot manipulation tasks."
---
# CogACT2: Pretraining Simple Vision-Language-Action Models for Strong and Generalizable Robotic Manipulation

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37948

## TL;DR
CogACT2 is a simple 2.4 B‑parameter vision‑language‑action model that, with extensive pretraining and the ImageAct supervision technique, outperforms many state‑of‑the‑art models on simulation benchmarks and three real‑robot manipulation tasks.

## Key claims
- 2.4 B total parameters
- outperforms a broad range of SOTA models on diverse simulation benchmarks
- achieves strong performance on three real robots for bimanual and dexterous hand tasks

## Method
Combines a vision‑language model with an action transformer and trains on heterogeneous robot demos unified in camera space, augmented by ImageAct which turns static images into motion targets using scene geometry.

## Limitations
Performance is demonstrated only on a limited set of simulation benchmarks and three real‑robot platforms.

## Why it matters to you
Shows that a relatively compact, simple VLA architecture can achieve high‑level, generalizable robot manipulation, which is valuable for students exploring efficient model design and multimodal learning.

## Related
- [[wemm-ecom-advancing-multimodal-content-understanding-for-wechat]]
- [[gamer-a-generalist-vision-language-action-foundation-model-for-l]]
- [[seek-self-evolution-through-execution-knowledge-for-agentic-robo]]
