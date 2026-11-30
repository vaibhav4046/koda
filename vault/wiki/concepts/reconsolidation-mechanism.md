---
concept: "Reconsolidation mechanism"
aliases: ["Reconsolidation mechanism"]
summary: "LingBot-Map 2.0 introduces a Geometric Context Reconsolidation mode that periodically re-processes keyframes using bidirectional attention, eliminating drift w…"
sources: ["[[reconsolidatable-streaming-3d-reconstruction]]"]
updated: "2026-11-30"
contradictions: 0
---
# Reconsolidation mechanism

## Synthesis
LingBot-Map 2.0 introduces a Geometric Context Reconsolidation mode that periodically re-processes keyframes using bidirectional attention, eliminating drift without offline refinement [[reconsolidatable-streaming-3d-reconstruction]]. This feed-forward reconsolidation achieves state-of-the-art performance on nine settings across seven datasets, outperforming both loop-closure streaming methods and offline models on most benchmarks [[reconsolidatable-streaming-3d-reconstruction]]. The approach requires no iterative optimization, enabling efficient, real-time correction of accumulated errors while maintaining high reconstruction quality.

## Sources
- [[reconsolidatable-streaming-3d-reconstruction]] — Achieves state‑of‑the‑art performance on 9 settings across 7 datasets

## Tensions
- None noted yet.

## Related concepts
- [[transformers]]
