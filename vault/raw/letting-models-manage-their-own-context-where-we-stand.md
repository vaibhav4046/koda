# Letting Models Manage Their Own Context: Where We Stand

> https://huggingface.co/papers/2611.34147 (huggingface), filed 2026-11-30T13:58:38.438Z; raw backfilled 2026-11-30T14:55:06.648Z from the stored note (original abstract not cached)

## Abstract (as stored)
Agent harnesses today manage context on the model's behalf: when the window fills, the harness triggers a compaction that summarizes the history.

## Key claims (as stored)
- We gave models control over their own context in \nooa, NVIDIA's open source agent harness, and compared the two strategies on document research and machine learning engineering across context budgets from 8K to 512K tokens.
- Models that use the context API effectively reach higher accuracy, often with fewer input tokens, especially at tight budgets: GPT 6.
- 1 nearly triples its score at a 32K budget on OfficeQA Pro v2 (21\%~rightarrow~56\%), and Kimi gains with up to 41\% fewer input tokens.
