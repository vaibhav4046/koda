# State Space Attention: Learning Context-Dependent Memory Retention

> https://arxiv.org/abs/2611.33625 (arxiv), filed 2026-11-30T12:46:19.242Z; raw backfilled 2026-11-30T14:55:08.613Z from the stored note (original abstract not cached)

## Abstract (as stored)
Standard attention's key-value cache grows linearly with context length.

## Key claims (as stored)
- On our retrieval and reasoning benchmarks, SSA matches or comes within a few points of full attention on most tasks, far outperforms a Transformer with the same readable budget on every long-context retrieval task we evaluate, and matches or outperforms one with about 4 times that budget, while using constant inference memory.
- We also pretrain and post-train 400M-parameter models and measure how SSA's training and inference costs scale with context length and model size.
