# PartAgent: Agentic 3D Part Segmentation via Expert Integration and Closed-Loop Refinement

> https://huggingface.co/papers/2611.32554 (huggingface), filed 2026-11-30T13:58:38.646Z; raw backfilled 2026-11-30T14:55:07.530Z from the stored note (original abstract not cached)

## Abstract (as stored)
Segmenting a 3D object into semantically meaningful parts requires joint reasoning about geometric structure and semantic context.

## Key claims (as stored)
- Segmenting a 3D object into semantically meaningful parts requires joint reasoning about geometric structure and semantic context.
- Pretrained 3D experts provide spatially grounded region proposals, while 2D experts provide semantic cues for identifying object parts.
- We present PartAgent, a training-free agentic framework for 3D part segmentation built upon two complementary modules: (i) Structural-Semantic Expert Integration combines regions predicted by the 3D expert with multiview semantic evidence from the 2D expert through image-to-surface correspondences, constructing compositional part partitions at multiple granularities.
