---
title: "ChipArc: Auditable Multi-Agent RTL Generation, Repair and Optimization with Verifier-Gated Memory"
authors: ["Kaili Wang","Ben Stoffelen","Alejandra Lopez de Aberasturi Gomez","Diederik M. Roijers","Ludovic Denoyer","Joyjit Kundu"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["llm agents","cs.ar","cs.ai","cs.ma","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.37679"
doi: null
arxivId: "2611.37679"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.648Z"
summary: "Register-transfer level (RTL) code must be both functionally correct and physically efficient in timing, area, and energy, yet LLM-based RTL agents draft plausible designs without being able to certify correctness or reliably guide repair."
---
# ChipArc: Auditable Multi-Agent RTL Generation, Repair and Optimization with Verifier-Gated Memory

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.37679

## TL;DR
Register-transfer level (RTL) code must be both functionally correct and physically efficient in timing, area, and energy, yet LLM-based RTL agents draft plausible designs without being able to certify correctness or reliably guide repair.

## Key claims
- We present ChipArc, an auditable multi-agent framework in which models propose RTL and diagnose failures while a deterministic controller verifies each candidate and promotes only strictly verified improvements, recording every decision for offline audit.
- Using Kimi K3, ChipArc solves 89 of 92 tasks in CVDP's non-commercial agentic code-generation subset at the lowest mean model cost per pass among the evaluated systems.
- On the 43 verifier-valid ChipBench Verilog-generation tasks, it solves a mean of 38 tasks, compared with 34 for ACE-RTL and 27 for MAGE.

## Method
We present ChipArc, an auditable multi-agent framework in which models propose RTL and diagnose failures while a deterministic controller verifies each candidate and promotes only strictly verified improvements, recording every decision for offline audit.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[longbusbench-benchmarking-llm-agents-for-long-horizon-bus-contro]]
- [[a-quantum-duality-for-grokking-transformers]]
