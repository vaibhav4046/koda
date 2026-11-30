---
title: "Attention Is All You Need"
authors: ["Ashish Vaswani","Noam Shazeer","Niki Parmar","Jakob Uszkoreit","Llion Jones","Aidan N. Gomez","Lukasz Kaiser","Illia Polosukhin"]
publishedAt: "2017-06-12"
source: "arxiv"
tags: ["transformers","attention","architecture"]
status: "unread"
url: "https://arxiv.org/abs/1706.03762"
doi: null
arxivId: "1706.03762"
validFrom: "2017-06-12"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T12:46:16.141Z"
summary: "Introduces the Transformer, a sequence model built only from attention, dropping recurrence and convolution entirely."
---
# Attention Is All You Need

## TL;DR
Introduces the Transformer, a sequence model built only from attention, dropping recurrence and convolution entirely.

## Key claims
- Reaches 28.4 BLEU on WMT 2014 English-to-German, beating prior best results including ensembles by over 2 BLEU.
- Sets a single-model state of the art of 41.8 BLEU on WMT 2014 English-to-French after 3.5 days of training on eight GPUs.
- Self-attention connects any two positions with a constant number of operations, which makes training highly parallel.

## Method
Encoder-decoder stacks of multi-head scaled dot-product attention with positional encodings and position-wise feed-forward layers.

## Limitations
Attention cost grows quadratically with sequence length, which later long-context work such as [[lost-in-the-middle]] and [[memgpt]] has to work around.

## Why it matters to you
Every model KODA calls is a Transformer; its context window limits are the reason KODA packs a bounded context.

## Related
- [[lost-in-the-middle]]
- [[retrieval-augmented-generation]]
