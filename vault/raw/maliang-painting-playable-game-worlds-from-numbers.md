# MaLiang: Painting Playable Game Worlds from Numbers

> https://huggingface.co/papers/2611.35782 (huggingface), filed 2026-11-30T13:58:38.743Z; raw backfilled 2026-11-30T14:55:06.939Z from the stored note (original abstract not cached)

## Abstract (as stored)
Recent playable video generation systems use a simulator to update the game state and a video model to render it.

## Key claims (as stored)
- Our Native Numerical Conditioning method encodes this map with a 9.
- 4-million-parameter class-pooling encoder, eliminating the need to render proxy footage or encode it with a video autoencoder.
- A distilled causal student streams at 22 frames per second on a single GPU, reflects game-state edits in the next generation step, and renders previously unseen procedurally generated worlds.
