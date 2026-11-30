---
title: "Don't Sleep, Keep Watch: Proactive Perception for Computer-Use Agents"
authors: ["Jiaqi Su","Jie-Jing Shao","Yichen Liu","Long-Kai Huang","Haiyan Yin"]
publishedAt: "2026-11-21"
source: "huggingface"
tags: ["long context","vision-language models","computer-use agents","inference latency","perception-action gap","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.28947"
doi: null
arxivId: "2611.28947"
validFrom: "2026-11-21"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.612Z"
summary: "Computer-use agents (CUAs) built on vision-language models are increasingly entrusted with long-horizon tasks in live desktop, web, and mobile environments, where the screen keeps changing on its own."
---
# Don't Sleep, Keep Watch: Proactive Perception for Computer-Use Agents

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.28947

## TL;DR
Computer-use agents (CUAs) built on vision-language models are increasingly entrusted with long-horizon tasks in live desktop, web, and mobile environments, where the screen keeps changing on its own.

## Key claims
- NightWatch couples the VLM agent with NightWatch-0.
- 8B, a lightweight System-1 model that performs streaming monitoring of the interface state and keeps the agent synchronized with the evolving environment at low computational cost and latency, thereby grounding each decision in the current state rather than an outdated snapshot and reducing both stale actions and idle waiting while preserving task success.
- Experiments on desktop and dynamic web environments (OSWorld-Verified and DynaCU-Bench) show that NightWatch, driven by a watcher of only 0.

## Method
To bridge this gap, we present NightWatch, a plug-and-play framework that endows any CUA with continuous, temporally grounded perception without changing the agent's model, prompt, or action space.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
