---
concept: "Video generation"
aliases: ["Video generation"]
summary: "Video generation for interactive world models requires continuous, low-latency output that adapts to user actions."
sources: ["[[shownow-fine-grained-speculative-streaming-for-responsive-world]]"]
updated: "2026-11-30"
contradictions: 0
---
# Video generation

## Synthesis
Video generation for interactive world models requires continuous, low-latency output that adapts to user actions. ShowNow demonstrates this by running a 5B model on a single H100 GPU, sustaining 480p video at 16 fps while pre-computing eight speculative futures. In ViZDoom, the full ShowNow deployment cuts median input-to-display latency from 620 ms to 208 ms compared to the native-block SolarWM-FT baseline, and matched-policy experiments reduce restart empty ticks from 1 [[shownow-fine-grained-speculative-streaming-for-responsive-world]]

## Sources
- [[shownow-fine-grained-speculative-streaming-for-responsive-world]] — On a single H100, our 5B model sustains 480p generation at 16 fps with eight prepared futures.

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
