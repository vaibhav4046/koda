# Rewirable Circuits in Transformers with Loom Attention

> https://huggingface.co/papers/2611.30634 (huggingface), filed 2026-11-30T13:58:38.520Z; raw backfilled 2026-11-30T14:55:08.120Z from the stored note (original abstract not cached)

## Abstract (as stored)
We propose loom attention, which allows a Transformer to dynamically rewire its circuits at every token by interweaving a head's vertical attention over the outputs of earlier heads (to obtain its query, key and value) with its horizontal attention over tokens.

## Key claims (as stored)
- Across model sizes and training token budgets in language modeling and downstream tasks, LoomFormer matches Transformers trained with over 3x compute and recent residual-stream baselines (HC/mHC, MUDDFormer, AttnRes) trained with ~1.
- 7-2.
- 8x.
