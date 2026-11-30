---
concept: "Reinforcement learning"
aliases: ["reinforcement learning","rl"]
summary: "In quantum circuit design, RL replaces costly two-qubit and non-Clifford $T$ gates with equivalent, lower-overhead circuits, reducing error rates."
sources: ["[[g-skill-graph-grounded-skill-evolution-for-agentic-reinforcement]]","[[effects-of-structural-reward-shaping-on-biophysical-properties-i]]","[[latentrl-qas-transfer-via-latent-reinforcement-learning-for-quan]]","[[cot-proxy-cross-format-transfer-for-distilling-long-horizon-poli]]","[[maco-rl-scaling-agent-capabilities-with-mixed-task-reinforcement]]","[[agent-learning-from-single-feedback-deployment-experience]]","[[lazy-agents-answer-against-their-own-beliefs-reinforcement-learn]]","[[bathys-advancing-deep-search-agents]]","[[wiser-rl-a-wake-sleep-learning-mechanism-for-robot-reinforcement]]","[[memrsi-learning-self-improving-memory-agents-via-recursive-polic]]","[[what-makes-good-data-for-training-coding-agents-a-systematic-stu]]","[[multimodal-generative-quantum-circuit-optimization-with-verifier]]","[[pocketrl-training-a-7b-language-model-with-reinforcement-learnin]]","[[learning-to-persist-in-visual-search]]"]
updated: "2026-11-30"
contradictions: 0
---
# Reinforcement learning

## Synthesis
In quantum circuit design, RL replaces costly two-qubit and non-Clifford $T$ gates with equivalent, lower-overhead circuits, reducing error rates [[multimodal-generative-quantum-circuit-optimization-with-verifier]]. Scaling RL to large models is now feasible: PocketRL trains a 7B language model on a single RTX 5090 in under eight hours, compressing gradients with ActGRA and 16-bit weights to cut memory by 84% while preserving 45% of gradients at rank 128 versus 7% for random projection [[pocketrl-training-a-7b-language-model-with-reinforcement-learnin]]. In visual search, Persistent Exploration trains vision-language models to continue searching after failures, raising hard VisualProbe accuracy from 50 % to 66 % and improving recovery rates [[learning-to-persist-in-visual-search]].

## Sources
- [[g-skill-graph-grounded-skill-evolution-for-agentic-reinforcement]] — Equipping large language model agents with reusable skills improves exploration and generalization in agentic reinforcement learning.
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]] — RL achieves 71.6% QC pass rate vs 4.3% baseline and 11.0% SFT
- [[latentrl-qas-transfer-via-latent-reinforcement-learning-for-quan]] — However, transferring what an agent has learned from one number of qubits to another is still weakly explored: the state, the action space…
- [[cot-proxy-cross-format-transfer-for-distilling-long-horizon-poli]] — Distilling the actions of Qwen3.
- [[maco-rl-scaling-agent-capabilities-with-mixed-task-reinforcement]] — Despite its appeal, scaling MixRL poses significant challenges in achieving stable and efficient mixed-task learning, effectively allocatin…
- [[agent-learning-from-single-feedback-deployment-experience]] — After deployment, users would like these assistants to improve as they work.
- [[lazy-agents-answer-against-their-own-beliefs-reinforcement-learn]] — RLVB improves the base model in all nine settings, by 17.
- [[bathys-advancing-deep-search-agents]] — To address these requirements, we present Bathys 9B and 27B deep search agents built around a training framework that spans verifiable ques…
- [[wiser-rl-a-wake-sleep-learning-mechanism-for-robot-reinforcement]] — We introduce WISER-RL ({W}ake--sleep policy improvement loop, {I}mitation, and {S}elective {E}xperience {R}eplay), a composite reinforcemen…
- [[memrsi-learning-self-improving-memory-agents-via-recursive-polic]] — As the policy improves, its remaining failure modes and learning needs change, while a fixed harness continues to organize interaction, fee…
- [[what-makes-good-data-for-training-coding-agents-a-systematic-stu]] — We find that unsolved often means mislabelled: 74% of the tasks that a 9B base model never solves have a test that rejects correct fixes (a…
- [[multimodal-generative-quantum-circuit-optimization-with-verifier]] — A size curriculum further extends training from short (20--100-gate) circuits up to 300 gates on 5--20 qubits.
- [[pocketrl-training-a-7b-language-model-with-reinforcement-learnin]] — Memory use reduced by 84% for 7B model
- [[learning-to-persist-in-visual-search]] — Accuracy on hard VisualProbe tasks rises from 50.0% to 66.0%

## Tensions
- None noted yet.

## Related concepts
- [[agents]]
- [[foundation-model]]
- [[quantum]]
- [[rag]]
- [[long-context]]
- [[memory]]
- [[rollouts]]
