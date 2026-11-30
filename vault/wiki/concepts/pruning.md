---
concept: "Pruning"
aliases: ["Pruning"]
summary: "Pruning refers to the process of removing or reducing the size of a model’s parameters or architecture to improve efficiency while maintaining performance."
sources: ["[[iris-content-guard-conversation-review-at-scale]]"]
updated: "2026-11-30"
contradictions: 0
---
# Pruning

## Synthesis
Pruning refers to the process of removing or reducing the size of a model’s parameters or architecture to improve efficiency while maintaining performance. Recent work demonstrates that lightweight, open-weight safety classifiers can be pruned effectively, achieving high accuracy with minimal computational overhead. For example, Iris Content Guard uses a pruned model that scores user requests and assistant responses across 14 harm categories in a single forward pass, attaining ~89 % F1 and catching 78.6 % of harmful requests and 93.2 % of harmful responses at a ≤5 % safe-item flag rate, all while requiring 2-14× less compute per item than competing models [[iris-content-guard-conversation-review-at-scale]] (≤120 words).

## Sources
- [[iris-content-guard-conversation-review-at-scale]] — 88.8% F1 on requests and 89.0% F1 on responses

## Tensions
- None noted yet.

## Related concepts
- [[fine-tuning]]
