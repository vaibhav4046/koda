# LightDecision-1: An Open-Vocabulary Probabilistic Multimodal Decision Model

> https://huggingface.co/papers/2611.37375 (huggingface), filed 2026-11-30T13:58:38.436Z; raw backfilled 2026-11-30T14:55:06.672Z from the stored note (original abstract not cached)

## Abstract (as stored)
A visual agent acts on what it sees, and needs to observe at each step to make fast and scene-grounded decisions.

## Key claims (as stored)
- However, existing System-1 decision models risk disrupting visual-semantic representations through reused vocabulary tokens, struggle to capture option interactions without order sensitivity, and scale poorly to large option sets.
- Thus, we introduce LightDecision-1, a family of 4B and 27B open-vocabulary multimodal System-1 decision models that produce a probability distribution over a variable set of natural-language options in a single forward pass.
- Then, we apply reinforcement learning for calibrated decisions with unbiased gradient estimates, sampling multiple options in parallel to improve calibration and training efficiency.
