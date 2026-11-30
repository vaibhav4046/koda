# Beyond Top-k Retrieval: Evidence Placement for Long-Context Retrieval-Augmented Generation

> https://doi.org/10.3837/tiis.2026.10.014 (openalex), fetched 2026-11-30T14:35:46.349Z

## Abstract
Large language models rely on retrieved evidence, yet answer quality may decline when key evidence appears late in a long context. Prior work has improved retrieval and reranking, leaving evidence order underexplored. We compare four context-ordering strategies on four Question Answering (QA) datasets. RelPos1, a diagnostic condition that moves a benchmark-relevant document to the first position, improved Top-20 results over GPT-based selection by 0.110–0.245 in overall score and 4.41–7.55 percentage points in correctness; all gains were statistically significant. Its performance was comparable to bge reranking, with no significant difference in most paired tests. These results show that evidence placement is a measurable design factor in long-context QA. Because RelPos1 uses gold relevance labels and the same model family was used for generation and evaluation, cross-model and human validation is needed. The findings may also benefit biomedical search, education, and decision support.
