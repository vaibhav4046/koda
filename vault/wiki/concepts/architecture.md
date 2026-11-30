---
concept: "Architecture"
aliases: ["Architecture"]
summary: "The Transformer architecture replaces recurrence and convolution with self-attention, enabling every token to attend to all others in a single, highly parallel…"
sources: ["[[attention-is-all-you-need]]"]
updated: "2026-11-30"
contradictions: 0
---
# Architecture

## Synthesis
The Transformer architecture replaces recurrence and convolution with self-attention, enabling every token to attend to all others in a single, highly parallel operation [[attention-is-all-you-need]]. This design achieves state-of-the-art performance, scoring 28.4 BLEU on WMT 2014 English-to-German and 41.8 BLEU on English-to-French with a single model trained in 3.5 days on eight GPUs [[attention-is-all-you-need]]. By eliminating sequential dependencies, the Transformer allows efficient scaling and rapid training, establishing a new benchmark for sequence modeling.

## Sources
- [[attention-is-all-you-need]] — Reaches 28.4 BLEU on WMT 2014 English-to-German, beating prior best results including ensembles by over 2 BLEU.

## Tensions
- None noted yet.

## Related concepts
- [[transformers]]
