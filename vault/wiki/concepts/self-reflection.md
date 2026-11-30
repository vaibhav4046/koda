---
concept: "Self reflection"
aliases: ["Self reflection"]
summary: "Self-reflection in language models refers to the ability to introspect on their own outputs, deciding when to retrieve external knowledge and critiquing genera…"
sources: ["[[self-rag]]"]
updated: "2026-11-30"
contradictions: 0
---
# Self reflection

## Synthesis
Self-reflection in language models refers to the ability to introspect on their own outputs, deciding when to retrieve external knowledge and critiquing generated content. The Self-RAG framework demonstrates this by training a model to generate “reflection tokens” that trigger on-demand retrieval and self-critique, leading to higher factuality and citation accuracy in long-form generation [[self-rag]]. Experiments show that Self-RAG 7B and 13B surpass ChatGPT and retrieval-augmented Llama2-chat on open-domain QA, reasoning, and fact verification tasks, illustrating the effectiveness of self-reflection for improving both accuracy and reliability.

## Sources
- [[self-rag]] — Self-RAG 7B and 13B outperform ChatGPT and retrieval-augmented Llama2-chat on open-domain QA, reasoning and fact verification.

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
