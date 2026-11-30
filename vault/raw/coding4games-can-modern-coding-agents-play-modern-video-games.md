# Coding4Games: Can Modern Coding Agents Play Modern Video Games?

> https://huggingface.co/papers/2611.31974 (huggingface), filed 2026-11-30T13:58:38.761Z; raw backfilled 2026-11-30T14:55:04.149Z from the stored note (original abstract not cached)

## Abstract (as stored)
Games, especially modern AAA games, challenge language models to perceive complex scenes, control actions, and make decisions over long horizons.

## Key claims (as stored)
- We thus introduce Coding4Games, a benchmark for evaluating whether coding agents can develop standalone programs that play modern games through visual observations and standard game inputs.
- Coding4Games has three defining features: 1) Diverse Modern Games, covering 15 games with diverse visual, strategic, and control demands; 2) Development-Test Separation, in which a coding agent uses a sandbox and the standard player interface to iteratively develop a program, after which the selected program is frozen and independently tested without language-model inference; and 3) Outcome and Process Evaluation, which measures not only game performance and reliability but also how agents use feedback, revise programs, and resolve problems during development.
- Across 15 games, the best program per game outscores the strongest GUI baseline on 13 and ties it on one.
