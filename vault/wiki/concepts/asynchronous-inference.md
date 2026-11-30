---
concept: "Asynchronous inference"
aliases: ["Asynchronous inference"]
summary: "Asynchronous inference enables robots to generate large action drafts in parallel with environment execution, reducing latency but risking divergence from the…"
sources: ["[[save-wam-speculative-action-verification-with-environment-feedba]]"]
updated: "2026-11-30"
contradictions: 0
---
# Asynchronous inference

## Synthesis
Asynchronous inference enables robots to generate large action drafts in parallel with environment execution, reducing latency but risking divergence from the true state. The SAVE-WAM framework introduces a training-free verification step that re-evaluates these drafts against fresh observations, rejecting any that deviate from the current world state [[save-wam-speculative-action-verification-with-environment-feedba]]. This closed-loop correction dramatically improves task success-raising the Hanging Mug success from 2 % to 42 % and overall success from 82.76 % to 92.76 %-while still allowing larger action chunks (up to 1.97×) and achieving a 1.55× end-to-end speedup. Thus, SAVE-WAM preserves the latency benefits of asynchronous inference while ensuring reliable execution.

## Sources
- [[save-wam-speculative-action-verification-with-environment-feedba]] — Success rises from 2% to 42% on the Hanging Mug task

## Tensions
- None noted yet.

## Related concepts
- [[speculative-decoding]]
