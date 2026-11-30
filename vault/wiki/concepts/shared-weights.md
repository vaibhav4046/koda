---
concept: "Shared weights"
aliases: ["Shared weights"]
summary: "Looped transformers reuse a single block of shared weights across the depth of the network, enabling a compact model that can be run for multiple “loops” to pr…"
sources: ["[[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]]"]
updated: "2026-11-30"
contradictions: 0
---
# Shared weights

## Synthesis
Looped transformers reuse a single block of shared weights across the depth of the network, enabling a compact model that can be run for multiple “loops” to produce progressively refined outputs. Because each loop yields an intermediate result, loop guidance can be applied between outputs of different loop counts, improving sample quality with minimal extra compute [[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]]. On SD3-medium, a looped student using only about 37 % of the teacher’s parameters matches the teacher on average across GenEval, ImageReward, PickScore, and HPSv2. Running two loops uses roughly 58 % of the teacher’s compute, while four loops further enhance performance [[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]].

## Sources
- [[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]] — Meanwhile, because a looped model produces an output after every loop, we also construct loop guidance between the outputs of different loo…

## Tensions
- None noted yet.

## Related concepts
- [[transformers]]
