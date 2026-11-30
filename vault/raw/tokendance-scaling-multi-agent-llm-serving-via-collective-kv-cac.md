# TokenDance: Scaling Multi-Agent LLM Serving via Collective KV Cache Sharing

> https://doi.org/10.48550/arxiv.2604.03143 (openalex), filed 2026-11-30T14:21:41.525Z; raw backfilled 2026-11-30T14:55:08.853Z from the stored note (original abstract not cached)

## Abstract (as stored)
Multi-agent LLM applications organize execution in synchronized rounds where a central scheduler gathers outputs from all agents and redistributes the combined context.

## Key claims (as stored)
- Its Diff-Aware Storage encodes sibling caches as block-sparse diffs against a single master copy, achieving 11-17x compression on representative workloads.
- Evaluation on GenerativeAgents and AgentSociety shows that TokenDance supports up to 2.
- 7x more concurrent agents than vLLM with prefix caching under SLO requirement, reduces per-agent KV Cache storage by up to 17.
