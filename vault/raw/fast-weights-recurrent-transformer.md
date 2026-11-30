# Fast Weights Recurrent Transformer

> https://arxiv.org/abs/2611.36210 (arxiv), filed 2026-11-30T13:58:38.636Z; raw backfilled 2026-11-30T14:55:05.691Z from the stored note (original abstract not cached)

## Abstract (as stored)
The key--value (KV) cache of softmax attention can be viewed as a nonlinear fast-weight network, yet standard sliding-window caching updates it through first-in-first-out (FIFO) replacement.

## Key claims (as stored)
- On FineWeb, learned refinement reduces validation loss significantly relative to FIFO-based recurrent Transformers at tested memory sizes up to 128 entries.
