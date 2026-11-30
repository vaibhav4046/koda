---
concept: "Language model"
aliases: ["Language model"]
summary: "Language models can be steered to produce text that mirrors a particular user’s style by first extracting that style explicitly."
sources: ["[[explicit-style-extraction-for-personalized-long-form-text-genera]]"]
updated: "2026-11-30"
contradictions: 0
---
# Language model

## Synthesis
Language models can be steered to produce text that mirrors a particular user’s style by first extracting that style explicitly. StylePrism, a taxonomy of 28 stylistic aspects across seven categories, is used to capture a user’s patterns, quoted evidence, and habits. The SP-Refine method then drafts from the user’s samples and revises the draft twice against this profile, guided by the model’s own style scores. On the LongLaMP long-form tasks, SP-Refine outperforms a retrieval-augmented baseline on 25 of 27 ROUGE and METEOR comparisons, improving scores by an average of 2 % and up to 35 % [[explicit-style-extraction-for-personalized-long-form-text-genera]]

## Sources
- [[explicit-style-extraction-for-personalized-long-form-text-genera]] — We introduce StylePrism, a taxonomy of 28 stylistic aspects in seven categories, and SP-Refine, an inference-time method that makes style e…

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
