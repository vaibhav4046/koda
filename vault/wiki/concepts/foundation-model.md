---
concept: "Foundation model"
aliases: ["Foundation model"]
summary: "Recent work on plasmid design demonstrates how biologically motivated rewards can dramatically improve model performance: RL fine-tuning of PlasmidGPT raises t…"
sources: ["[[effects-of-structural-reward-shaping-on-biophysical-properties-i]]","[[what-a-forecasting-leaderboard-can-establish-resolution-reportin]]"]
updated: "2026-11-30"
contradictions: 0
---
# Foundation model

## Synthesis
Recent work on plasmid design demonstrates how biologically motivated rewards can dramatically improve model performance: RL fine-tuning of PlasmidGPT raises the quality-control pass rate from 4.3 % (pretrained) and 11.0 % (SFT) to 71.6 %, and boosts per-token log-likelihood by +0.83 nats on held-out plasmids. The key reward component is a cassette-arrangement bonus, as shown in a five-model ablation study [[effects-of-structural-reward-shaping-on-biophysical-properties-i]]. This illustrates how task-specific reinforcement signals can transform a generic foundation model into a high-performance, domain-specific generator. Similarly, a foundation model for time-series forecasting is pretrained once and then asked to forecast unseen series, with its evidence coming from scores on held-out datasets [[what-a-forecasting-leaderboard-can-establish-resolution-reportin]] .

## Sources
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]] — RL achieves 71.6% QC pass rate vs 4.3% baseline and 11.0% SFT
- [[what-a-forecasting-leaderboard-can-establish-resolution-reportin]] — GIFT-Eval resolves 6.

## Tensions
- None noted yet.

## Related concepts
- [[reinforcement-learning]]
- [[rag]]
