---
title: "VideoCoS: When Do Executable World States Help Video Reasoning and Generation?"
authors: ["Shoubin Yu","Daeun Lee","Zun Wang","Han Lin","Yue Zhang","Mohit Bansal"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["reasoning","video reasoning","video generation","embodied planning","executable program","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.35375"
doi: null
arxivId: "2611.35375"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.474Z"
summary: "Video reasoning and generation often depend on the underlying world state, e."
---
# VideoCoS: When Do Executable World States Help Video Reasoning and Generation?

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.35375

## TL;DR
Video reasoning and generation often depend on the underlying world state, e.

## Key claims
- We investigate whether and when representing this state as an executable program improves video reasoning, generation, and embodied planning.
- (1) Executable states help when a task reduces to explicit geometric operations on 3D structure, such as imagined-viewpoint reasoning, novel-view rendering, and rigid object placement.
- (2) They fall short when answers combine several noisy state estimates (e.

## Method
We introduce a unified read-write formulation that casts reasoning as state queries and generation as state edits, alongside Video Reasoning and Generation via Code States (VideoCoS), a decoupled agentic framework operating via Blender code.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]]
- [[vibevideoagent-closing-the-perceptual-loop-for-code-driven-video]]
