---
concept: "Rollouts"
aliases: ["Rollouts"]
summary: "Rollouts refer to the iterative process of repeatedly sampling and evaluating candidate solutions in a visual search task."
sources: ["[[learning-to-persist-in-visual-search]]"]
updated: "2026-11-30"
contradictions: 0
---
# Rollouts

## Synthesis
Rollouts refer to the iterative process of repeatedly sampling and evaluating candidate solutions in a visual search task. In the study “Learning to Persist in Visual Search” [[learning-to-persist-in-visual-search]], a Persistent Exploration strategy was introduced for vision-language models. By encouraging the model to continue searching after initial failures, the approach raised hard VisualProbe accuracy from 50.0 % to 66.0 % on Qwen3-VL-8B-Instruct, outperforming comparable-size baselines. The training regimen reduces premature confident errors and increases the recovery rate, demonstrating that persistent rollouts can substantially improve hard visual search performance.

## Sources
- [[learning-to-persist-in-visual-search]] — Accuracy on hard VisualProbe tasks rises from 50.0% to 66.0%

## Tensions
- None noted yet.

## Related concepts
- [[reinforcement-learning]]
