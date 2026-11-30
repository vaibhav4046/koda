---
concept: "Longwm bench"
aliases: ["Longwm bench"]
summary: "LongWM-Bench evaluates interactive world models over extended periods, addressing the gap in evidence for long-horizon reliability."
sources: ["[[longwm-bench-benchmarking-persistent-and-navigable-worlds-over-l]]"]
updated: "2026-11-30"
contradictions: 0
---
# Longwm bench

## Synthesis
LongWM-Bench evaluates interactive world models over extended periods, addressing the gap in evidence for long-horizon reliability. The benchmark comprises 300 tasks with target rollouts of 60-180 seconds, testing whether models maintain visual fidelity and correct action execution during prolonged use [[longwm-bench-benchmarking-persistent-and-navigable-worlds-over-l]]. Twelve state-of-the-art models were assessed, revealing distinct capability profiles: models that preserve appearance consistency can still fail at revisit retention, and accurate camera responses may coexist with weak physical and causal validity [[longwm-bench-benchmarking-persistent-and-navigable-worlds-over-l]]. This highlights that short-term metrics do not guarantee long-term robustness, underscoring the need for benchmarks that probe persistent, navigable world understanding.

## Sources
- [[longwm-bench-benchmarking-persistent-and-navigable-worlds-over-l]] — We introduce LongWM-Bench, a benchmark of 300 tasks with target rollout durations of 60-180 seconds.

## Tensions
- None noted yet.

## Related concepts
- [[memory]]
