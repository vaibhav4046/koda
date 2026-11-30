---
title: "ACAP: Asynchronous Coding Agents for Efficient Robot Control"
authors: ["Zexin He","Rui Li","Yushi Lan","Chengkai Jin","Zhi Hou","Xingang Pan"]
publishedAt: "2026-11-23"
source: "huggingface"
tags: ["reasoning","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.31205"
doi: null
arxivId: "2611.31205"
validFrom: "2026-11-23"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.495Z"
summary: "Coding agents can construct and revise robot behavior during execution, but using one agent for the whole robot can delay otherwise independent work."
---
# ACAP: Asynchronous Coding Agents for Efficient Robot Control

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.31205

## TL;DR
Coding agents can construct and revise robot behavior during execution, but using one agent for the whole robot can delay otherwise independent work.

## Key claims
- Across 72 real-world rollouts covering 25 task/platform settings, ACAP reduces task-balanced time cost by 28.
- 2% compared with a single-agent Direct Policy, with improvements across Fully Parallel, Parallel-Sequential, and Collaborative tasks.
- Across all eight Collaborative settings, ACAP also achieves lower mean time cost than Fixed Delegation, where only member agents can control their assigned groups.

## Method
We introduce Asynchronous Coding Agents as Policy (ACAP), an asynchronous framework that organizes one robot as a team of persistent agents.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]]
- [[videocos-when-do-executable-world-states-help-video-reasoning-an]]
