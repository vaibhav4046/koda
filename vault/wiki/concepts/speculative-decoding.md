---
concept: "Speculative decoding"
aliases: ["speculative decoding","draft model","drafting"]
summary: "Speculative decoding techniques now include a multi-layer latent-conditioned drafter that runs in parallel with verification, eliminating drafting latency and…"
sources: ["[[dmtp-a-better-first-token-for-block-drafting-via-mtp]]","[[save-wam-speculative-action-verification-with-environment-feedba]]","[[specgui-co-designing-phase-specialised-speculative-decoding-and]]","[[speculate-in-the-right-order-efficient-self-speculative-decoding]]","[[parallel-parallel-speculative-decoding]]"]
updated: "2026-11-30"
contradictions: 0
---
# Speculative decoding

## Synthesis
Speculative decoding techniques now include a multi-layer latent-conditioned drafter that runs in parallel with verification, eliminating drafting latency and boosting inference speed. PaPaSpec achieves 3.44-5.98× speedup on single-request H100 decoding across seven benchmarks, outpacing DFlash by 19-31 % and D-PACE by 9-18 %. It also delivers 5-10 % gains in vLLM single-batch performance and 1.7-11.1 % improvements in multi-batch settings up to 16 requests [[parallel-parallel-speculative-decoding]]. These gains complement earlier methods such as SAVE-WAM’s verification step [[save-wam-speculative-action-verification-with-environment-feedba]], SpecGUI’s phase-specialised token pruning [[specgui-co-designing-phase-specialised-speculative-decoding-and]], and SAO’s efficient self-speculative ordering [[speculate-in-the-right-order-efficient-self-speculative-decoding]].

## Sources
- [[dmtp-a-better-first-token-for-block-drafting-via-mtp]] — Across short- and long-context benchmarks on Qwen3.
- [[save-wam-speculative-action-verification-with-environment-feedba]] — Success rises from 2% to 42% on the Hanging Mug task
- [[specgui-co-designing-phase-specialised-speculative-decoding-and]] — 3.35× decoding speedup over autoregressive baselines
- [[speculate-in-the-right-order-efficient-self-speculative-decoding]] — SAO reduces decoding time by up to 30% across multiple backbones
- [[parallel-parallel-speculative-decoding]] — 3.44‑5.98× speedup on single‑request H100 decoding (7 benchmarks)

## Tensions
- None noted yet.

## Related concepts
- [[dflash]]
- [[asynchronous-inference]]
- [[agents]]
