# Explicit Style Extraction for Personalized Long-Form Text Generation

> https://huggingface.co/papers/2611.27211 (huggingface), filed 2026-11-30T13:58:38.614Z; raw backfilled 2026-11-30T14:55:05.623Z from the stored note (original abstract not cached)

## Abstract (as stored)
Personalized long-form generation asks a language model to write new text the way a specific user would.

## Key claims (as stored)
- We introduce StylePrism, a taxonomy of 28 stylistic aspects in seven categories, and SP-Refine, an inference-time method that makes style extraction an explicit step: the model first fills StylePrism with the user's patterns, quoted evidence, and habits to avoid, then drafts from the user's samples and revises the draft twice against this profile, guided by its own style scores.
- On the three long-form tasks of LongLaMP with three LLMs, SP-Refine outperforms LongLaMP's retrieval-augmented baseline in 25 of 27 ROUGE and METEOR comparisons, by 10.
- 2% on average and by up to 35.
