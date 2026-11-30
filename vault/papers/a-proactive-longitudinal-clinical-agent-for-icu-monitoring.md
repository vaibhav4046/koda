---
title: "A Proactive Longitudinal Clinical Agent for ICU Monitoring"
authors: ["Qian Yang","Pengcheng Qiu","Qiaoyu Zheng","Kai Wang","Shanhua Tang","Yue Qiu","Weidi Xie","Ya Zhang","Chaoyi Wu"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.ai"]
status: "unread"
url: "https://arxiv.org/abs/2611.37906"
doi: null
arxivId: "2611.37906"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.771
filedAt: "2026-11-30T16:12:27.774Z"
summary: "ICUGuardian, a multi‑agent LLM system with chronological memory, outperforms rule‑based and single‑agent baselines in ICU monitoring, achieving higher recall and fewer false alerts."
---
# A Proactive Longitudinal Clinical Agent for ICU Monitoring

> Filed by KODA (groq) from arxiv - https://arxiv.org/abs/2611.37906

## TL;DR
ICUGuardian, a multi‑agent LLM system with chronological memory, outperforms rule‑based and single‑agent baselines in ICU monitoring, achieving higher recall and fewer false alerts.

## Key claims
- Intervention recall rose from 54.1% to 78.7%
- Alerts reduced by 43.9% compared to GPT‑5.5 baseline
- 82.6% of alerts judged appropriate and 93.7% of answers usable

## Method
A multi‑agent architecture with persistent clinical memory coordinates ICU‑specific tools and guideline reasoning, evaluated on 317.5 patient‑days (7,742 hourly decisions) from MIMIC‑IV, eICU‑CRD and NWICU.

## Limitations
Evaluation is retrospective replay; real‑time clinical impact remains untested.

## Why it matters to you
Shows how language‑model agents with memory can proactively assist clinicians, a promising direction for students studying AI‑driven healthcare reasoning.

## Related
- [[mirix-20-multi-agent-memory-system]]
- [[redundancy-is-not-independence-measuring-and-delaying-opinion-ho]]
- [[retrieval-augmented-generation-for-document-question-answering-a]]
