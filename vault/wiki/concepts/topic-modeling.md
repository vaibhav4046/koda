---
concept: "Topic modeling"
aliases: ["Topic modeling"]
summary: "UNREAL adds <500 K parameters to a frozen LLM to internally select evidence, boosting retrieval recall and long-context task performance while cutting compute."
sources: ["[[on-the-computational-complexity-of-retrieval-augmented-generatio]]","[[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]","[[measuring-and-charging-for-retained-context-in-long-context-llm]]","[[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]]","[[unreal-unifying-retrieval-and-long-context-with-a-single-model]]","[[rethinking-retrieval-in-the-long-context-era-training-free-seman]]","[[retrieval-augmented-generation-for-document-question-answering-a]]"]
updated: "2026-11-30"
contradictions: 0
---
# Topic modeling

## Synthesis
UNREAL adds <500 K parameters to a frozen LLM to internally select evidence, boosting retrieval recall and long-context task performance while cutting compute [[unreal-unifying-retrieval-and-long-context-with-a-single-model]]. The paper presents a training-free semantic-tree framework that selects and organizes parts of a full document to improve QA performance, cutting context length by over half while boosting accuracy [[rethinking-retrieval-in-the-long-context-era-training-free-seman]]. Retrieval-Augmented Generation for document QA reviews sparse (BM25) and dense (dual-encoder) retrieval, vector search, re-ranking, and generation integration, proposing a five-layer pipeline for PDF-based QA that processes PDFs, chunks them, stores embeddings in a vector DB, and generates grounded answers via a Streamlit UI [[retrieval-augmented-generation-for-document-question-answering-a]].

## Sources
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]] — Exact fitting is ET‑R-complete via reduction to exact nonnegative matrix factorization
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]] — Provides five experiment configurations labeled P0‑P4
- [[measuring-and-charging-for-retained-context-in-long-context-llm]] — Cache hits cut repeated‑prefix compute cost by >100× at 65,536 tokens
- [[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]] — Median per‑task history lengths of 7.2K–32K tokens vs. ~256K token “long context” reference
- [[unreal-unifying-retrieval-and-long-context-with-a-single-model]] — Recall on HotpotQA improves from 49.1% to 73.2%
- [[rethinking-retrieval-in-the-long-context-era-training-free-seman]] — Improves average QA‑F1 by 1.72 points versus full‑context prompting
- [[retrieval-augmented-generation-for-document-question-answering-a]] — BM25 sparse retrieval and dense dual‑encoder embeddings are compared for relevance

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
- [[long-context]]
