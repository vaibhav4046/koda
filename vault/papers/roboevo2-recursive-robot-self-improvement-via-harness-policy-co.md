---
title: "RoboEvo^2: Recursive Robot Self-Improvement via Harness-Policy Co-Evolution"
authors: ["Chenzhi Liu","Jiehong Lin","Wei Huang","Xuzhao Huang","Haoyuan Li","Yang Zhang","Junchao Huang","Chenyeyang Cai","Bo Wang","Kazuhiro Kosuge","Zhongrui Wang","Xiaojuan Qi"]
publishedAt: "2026-11-25"
source: "huggingface"
tags: ["reasoning","vision-language-action policies","reasoning agents","coding agent","recursive harness-policy co-evolution","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.34675"
doi: null
arxivId: "2611.34675"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.735Z"
summary: "Robots should adapt to unfamiliar environments and acquire new skills through interaction, then execute those skills efficiently with practice."
---
# RoboEvo^2: Recursive Robot Self-Improvement via Harness-Policy Co-Evolution

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.34675

## TL;DR
Robots should adapt to unfamiliar environments and acquire new skills through interaction, then execute those skills efficiently with practice.

## Key claims
- Inspired by human learning through reasoning and practice, we propose RoboEvo^2, a framework for recursive harness-policy co-evolution.
- In Policy-to-Harness (P2H) evolution, policy failures guide a coding agent to search complementary Code, Code+ICL, and Code+Policy routes, consolidating verified solutions into reusable skills, routing strategies, and experience memory.
- In Harness-to-Policy (H2P) evolution, verified trajectories provide supervised training, while Counterfactual Preference Distillation (CPD) teaches the policy to favor successful corrections over failures from the same starting state.

## Method
Inspired by human learning through reasoning and practice, we propose RoboEvo^2, a framework for recursive harness-policy co-evolution.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]]
- [[videocos-when-do-executable-world-states-help-video-reasoning-an]]
