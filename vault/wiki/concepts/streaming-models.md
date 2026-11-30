---
concept: "Streaming models"
aliases: ["Streaming models"]
summary: "Streaming models generate video frame-by-frame, enabling real-time interaction such as prompt switching."
sources: ["[[residual-guidance-for-real-time-interactive-video-generation]]"]
updated: "2026-11-30"
contradictions: 0
---
# Streaming models

## Synthesis
Streaming models generate video frame-by-frame, enabling real-time interaction such as prompt switching. Residual Guidance (RG) enhances this capability by injecting prompt-specific residuals into the generation process, allowing users to alter the prompt mid-generation without sacrificing visual fidelity. Experiments show that RG improves prompt-switching performance across a range of scenarios-from single switches to long multi-switch sequences-on existing streaming models, including those already equipped with dedicated switching mechanisms [[residual-guidance-for-real-time-interactive-video-generation]].

## Sources
- [[residual-guidance-for-real-time-interactive-video-generation]] — Across settings ranging from a single switch to long multi-switch generation, RG substantially improves prompt switching capability on exis…

## Tensions
- None noted yet.

## Related concepts
- [[long-context]]
