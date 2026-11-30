# Sage-Med: Scaling Medical Multimodal Intelligence

> https://huggingface.co/papers/2611.34575 (huggingface), filed 2026-11-30T13:58:38.556Z; raw backfilled 2026-11-30T14:55:08.239Z from the stored note (original abstract not cached)

## Abstract (as stored)
Establishing effective scaling laws for medical multimodal large language models (MLLMs) remains a persistent and fundamental challenge.

## Key claims (as stored)
- Our systematic evaluation shows that existing medical MLLMs tend to underperform frontier general-purpose MLLMs across a range of medical tasks, while scaling model size primarily improves text capabilities rather than multimodal perception, and enabling reasoning modes fails to close this visual gap.
- To investigate how medical multimodal intelligence scales in practice, we introduce Sage-Med-Preview, a 35B-parameter medical multimodal model with 3B activated parameters, built by combining stage-specific curation over 322.
- 7 million candidate records with a progressive training curriculum spanning medical pretraining, staged supervised fine-tuning, and adaptive reinforcement learning.
