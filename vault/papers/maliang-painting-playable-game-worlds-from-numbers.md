---
title: "MaLiang: Painting Playable Game Worlds from Numbers"
authors: ["Zhiyang Deng","Shushan Xu","Yeying Jin"]
publishedAt: "2026-11-26"
source: "huggingface"
tags: ["retrieval-augmented generation","video diffusion transformer","per-pixel integer map","native numerical conditioning","class-pooling encoder","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.35782"
doi: null
arxivId: "2611.35782"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.743Z"
summary: "Recent playable video generation systems use a simulator to update the game state and a video model to render it."
---
# MaLiang: Painting Playable Game Worlds from Numbers

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.35782

## TL;DR
Recent playable video generation systems use a simulator to update the game state and a video model to render it.

## Key claims
- Our Native Numerical Conditioning method encodes this map with a 9.
- 4-million-parameter class-pooling encoder, eliminating the need to render proxy footage or encode it with a video autoencoder.
- A distilled causal student streams at 22 frames per second on a single GPU, reflects game-state edits in the next generation step, and renders previously unseen procedurally generated worlds.

## Method
We present MaLiang, which conditions a video diffusion transformer directly on a per-pixel integer map representing the scene, characters, body parts, and attack effects.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]
