# Attention Is All You Need

> https://arxiv.org/abs/1706.03762 (arxiv), filed 2026-11-30T12:46:16.141Z; raw backfilled 2026-11-30T14:55:03.809Z from the stored note (original abstract not cached)

## Abstract (as stored)
Introduces the Transformer, a sequence model built only from attention, dropping recurrence and convolution entirely.

## Key claims (as stored)
- Reaches 28.4 BLEU on WMT 2014 English-to-German, beating prior best results including ensembles by over 2 BLEU.
- Sets a single-model state of the art of 41.8 BLEU on WMT 2014 English-to-French after 3.5 days of training on eight GPUs.
- Self-attention connects any two positions with a constant number of operations, which makes training highly parallel.
