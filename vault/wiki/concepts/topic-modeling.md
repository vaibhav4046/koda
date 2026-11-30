---
concept: "Topic modeling"
aliases: ["Topic modeling"]
summary: "A recent study edited 453 M weights of a 30 B-parameter model, enabling it to process up to 1 M tokens without any gradient updates, matching a sibling trained…"
sources: ["[[on-the-computational-complexity-of-retrieval-augmented-generatio]]","[[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]","[[measuring-and-charging-for-retained-context-in-long-context-llm]]","[[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]]","[[unreal-unifying-retrieval-and-long-context-with-a-single-model]]","[[rethinking-retrieval-in-the-long-context-era-training-free-seman]]","[[retrieval-augmented-generation-for-document-question-answering-a]]","[[closed-form-weight-edits-for-long-context]]"]
updated: "2026-11-30"
contradictions: 0
---
# Topic modeling

## Synthesis
A recent study edited 453 M weights of a 30 B-parameter model, enabling it to process up to 1 M tokens without any gradient updates, matching a sibling trained on 262 k tokens [[closed-form-weight-edits-for-long-context]]. This approach complements retrieval-augmented generation pipelines that use sparse (BM25) and dense (dual-encoder) retrieval, vector search, re-ranking, and generation integration for PDF-based QA [[retrieval-augmented-generation-for-document-question-answering-a]]. Meanwhile, UNREAL adds fewer than 500 K parameters to a frozen LLM to internally select evidence, boosting retrieval recall and long-context task performance while cutting compute [[unreal-unifying-retrieval-and-long-context-with-a-single-model]]. A training-free semantic-tree framework further selects and organizes document parts to improve QA accuracy, halving context length [[rethinking-retrieval-in-the-long-context-era-training-free-seman]].

## Sources
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]] — Exact fitting is ET‑R-complete via reduction to exact nonnegative matrix factorization
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]] — Provides five experiment configurations labeled P0‑P4
- [[measuring-and-charging-for-retained-context-in-long-context-llm]] — Cache hits cut repeated‑prefix compute cost by >100× at 65,536 tokens
- [[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]] — Median per‑task history lengths of 7.2K–32K tokens vs. ~256K token “long context” reference
- [[unreal-unifying-retrieval-and-long-context-with-a-single-model]] — Recall on HotpotQA improves from 49.1% to 73.2%
- [[rethinking-retrieval-in-the-long-context-era-training-free-seman]] — Improves average QA‑F1 by 1.72 points versus full‑context prompting
- [[retrieval-augmented-generation-for-document-question-answering-a]] — BM25 sparse retrieval and dense dual‑encoder embeddings are compared for relevance
- [[closed-form-weight-edits-for-long-context]] — 65,536‑token model upgraded to 1,000,000‑token context

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
- [[long-context]]
