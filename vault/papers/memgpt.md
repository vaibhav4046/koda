---
title: "MemGPT: Towards LLMs as Operating Systems"
authors: ["Charles Packer","Sarah Wooders","Kevin Lin","Vivian Fang","Shishir G. Patil","Ion Stoica","Joseph E. Gonzalez"]
publishedAt: "2023-10-12"
source: "arxiv"
tags: ["memory","agents","long-context"]
status: "unread"
url: "https://arxiv.org/abs/2310.08560"
doi: null
arxivId: "2310.08560"
validFrom: "2023-10-12"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T12:46:16.141Z"
summary: "Treats the context window like RAM and external storage like disk, letting an LLM page memories in and out to work beyond its window."
---
# MemGPT: Towards LLMs as Operating Systems

## TL;DR
Treats the context window like RAM and external storage like disk, letting an LLM page memories in and out to work beyond its window.

## Key claims
- Virtual context management lets a fixed-window model analyse documents far larger than its context.
- In multi-session chat, MemGPT agents remember, reflect and evolve over long interactions.
- Interrupts and function calls give the model control over its own memory hierarchy.

## Method
A hierarchical memory (main context, recall storage, archival storage) managed by the LLM itself through function calls, inspired by OS paging.

## Limitations
Relies on the model calling memory functions correctly; weaker models struggle with the control flow.

## Why it matters to you
KODA's Obsidian vault plays the archival-memory role: durable, inspectable, and paged into context only when relevant.

## Related
- [[lost-in-the-middle]]
- [[longllmlingua]]
- [[self-rag]]
