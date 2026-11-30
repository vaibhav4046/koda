---
concept: "Fine tuning"
aliases: ["Fine tuning"]
summary: "Fine-tuning large language models involves adjusting pretrained weights with task-specific data to improve performance and safety."
sources: ["[[iris-content-guard-conversation-review-at-scale]]"]
updated: "2026-11-30"
contradictions: 0
---
# Fine tuning

## Synthesis
Fine-tuning large language models involves adjusting pretrained weights with task-specific data to improve performance and safety. Recent work demonstrates that lightweight safety classifiers can be integrated during fine-tuning to filter harmful content efficiently. For example, Iris Content Guard scores user requests and assistant responses across 14 harm categories in a single forward pass, achieving ~89 % F1 while using 2-14× less compute than competing models [[iris-content-guard-conversation-review-at-scale]]. This approach allows fine-tuned models to maintain high accuracy on benign inputs while effectively flagging 78.6 % of harmful requests and 93.2 % of harmful responses at a ≤5 % safe-item flag rate.

## Sources
- [[iris-content-guard-conversation-review-at-scale]] — 88.8% F1 on requests and 89.0% F1 on responses

## Tensions
- None noted yet.

## Related concepts
- [[pruning]]
