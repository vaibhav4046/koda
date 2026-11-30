---
concept: "Retrieval"
aliases: ["Retrieval"]
summary: "Retrieval-augmented generation (RAG) combines a parametric seq2seq generator with a non-parametric dense index of Wikipedia, allowing the model to look up fact…"
sources: ["[[retrieval-augmented-generation]]"]
updated: "2026-11-30"
contradictions: 0
---
# Retrieval

## Synthesis
Retrieval-augmented generation (RAG) combines a parametric seq2seq generator with a non-parametric dense index of Wikipedia, allowing the model to look up facts instead of memorising them [[retrieval-augmented-generation]]. This approach sets the state of the art on three open-domain QA benchmarks-Natural Questions, WebQuestions, and CuratedTrec-while producing more specific, diverse, and factual language than a parametric-only BART baseline. Moreover, the knowledge index can be swapped to update the model’s world knowledge without retraining, enabling continuous knowledge refreshment.

## Sources
- [[retrieval-augmented-generation]] — RAG sets the state of the art on three open-domain QA benchmarks: Natural Questions, WebQuestions and CuratedTrec.

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
