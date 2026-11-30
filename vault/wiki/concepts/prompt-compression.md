---
concept: "Prompt compression"
aliases: ["prompt compression","context compression"]
summary: "Prompt compression selectively retains tokens that are directly relevant to a question while discarding extraneous context, and it reorders documents so that k…"
sources: ["[[longllmlingua]]","[[unicorn-a-benchmark-for-unified-compression-and-reranking]]"]
updated: "2026-11-30"
contradictions: 0
---
# Prompt compression

## Synthesis
Prompt compression selectively retains tokens that are directly relevant to a question while discarding extraneous context, and it reorders documents so that key evidence appears early in the prompt. This approach, described in LongLLMLingua, boosts NaturalQuestions accuracy by up to 21.4 % while using roughly four times fewer tokens on GPT-3.5-Turbo, thereby cutting both latency and API cost in long-context settings. The document reordering also mitigates the position bias highlighted in “Lost in the Middle,” ensuring that important information is not buried in the middle of a long prompt [[longllmlingua]] Reranking and context compression are complementary strategies for identifying relevant document context in retrieval-augmented generation. ([[unicorn-a-benchmark-for-unified-compression-and-reranking]])

## Sources
- [[longllmlingua]] — Improves NaturalQuestions accuracy by up to 21.4% with about 4x fewer tokens on GPT-3.5-Turbo.
- [[unicorn-a-benchmark-for-unified-compression-and-reranking]] — The second-tier, integration testing, evaluates reranking and compression over a fixed retrieval pool spanning 17 datasets, 10 domains, and…

## Tensions
- None noted yet.

## Related concepts
- [[long-context]]
- [[rag]]
- [[evaluation]]
