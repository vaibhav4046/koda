---
title: "GUI-JEV: Grounded Action Selection for Fast GUI Automation"
authors: ["Shuai Dong","Ziyue Wang","Ji Zhao","Yongfu Zhu","Wenzheng Chang","Caoyuan Ma","Haiyuan Wan","Taiqiang Wu","Xuehui Wang","Kanghui Tian","Xiangnan Wu","Congcong Wang"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["gui agents","type-free gui execution","single-pass grounded control","executable action blocks"]
status: "unread"
url: "https://huggingface.co/papers/2611.35786"
doi: null
arxivId: "2611.35786"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 0.932
filedAt: "2026-11-30T13:01:40.965Z"
summary: "GUI-JEV predicts executable GUI actions in a single pass from screenshots, achieving high accuracy and low latency on benchmarks."
---
# GUI-JEV: Grounded Action Selection for Fast GUI Automation

> Filed by KODA (groq) from huggingface - https://huggingface.co/papers/2611.35786

## TL;DR
GUI-JEV predicts executable GUI actions in a single pass from screenshots, achieving high accuracy and low latency on benchmarks.

## Key claims
- 97.72% accuracy on ScreenSpot-v2
- 48.84% score on OSWorld-JEV at 1.65 s per step, 5.44 points above Qwen-CUA
- 4.30× speedup over Qwen-CUA

## Method
The model uses a shared visual pointer with within‑patch offset refinement to ground targets, and specialized heads to predict operation types and finite parameters, outputting up to four actions in one backbone pass.

## Limitations
It relies on screenshot input and may struggle with interfaces lacking clear visual cues.

## Why it matters to you
It shows how structured, low‑latency action prediction can make GUI automation faster and more reliable, a key interest for students studying multimodal grounding and efficient model design.

## Related
- [[lost-in-the-middle]]
- [[ree-a-scientific-research-entrance-exam-for-ai-agents]]
- [[reelcodebench-can-frontier-llms-edit-what-they-rebuild]]
