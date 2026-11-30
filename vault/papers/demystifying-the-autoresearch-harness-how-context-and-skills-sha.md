---
title: "Demystifying the Autoresearch Harness: How Context and Skills Shape Self-Evolving Agents"
authors: ["Kelvin Kiu-Wai Tam","Newt Hue-Nam K. Nguyen","Tianshi Zheng","Yunxiang Mo","Weihan Li","Zhongwei Xie","Chiu Yeung Tang","Jui-Yu Ho","Yangqiu Song","Ginny Y. Wong","Simon See"]
publishedAt: "2026-11-20"
source: "huggingface"
tags: ["long context","autoresearch agents","harness design","long-horizon self-evolving agents","context management","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.28244"
doi: null
arxivId: "2611.28244"
validFrom: "2026-11-20"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.759Z"
summary: "Autoresearch agents, which autonomously design, run, and refine experiments, are accelerating scientific progress, particularly in AI research."
---
# Demystifying the Autoresearch Harness: How Context and Skills Shape Self-Evolving Agents

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.28244

## TL;DR
Autoresearch agents, which autonomously design, run, and refine experiments, are accelerating scientific progress, particularly in AI research.

## Key claims
- Across MLE-Bench and KernelBench with gpt-oss-120b, gpt-6-luna, and gpt-6-sol, we isolate the effects of individual harness design choices by evaluating each against a recency-truncation baseline within a shared agent framework.
- For context management, we find that preserving individually accessible records of past attempts is more effective than maintaining a rolling summary, with context folding performing best across all six settings and improving upon the baseline by up to 19.
- 2%.

## Method
However, existing agents rely on harnesses that combine multiple mechanisms, making it difficult to determine how individual components contribute to performance.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]
