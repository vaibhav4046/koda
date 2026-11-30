---
concept: "Transformers and attention"
aliases: ["transformer","transformers","self-attention"]
summary: "Recent playable video generation systems use a simulator to update the game state and a video model to render it."
sources: ["[[attention-is-all-you-need]]","[[state-space-attention-learning-context-dependent-memory-retentio]]","[[reconsolidatable-streaming-3d-reconstruction]]","[[a-quantum-duality-for-grokking-transformers]]","[[non-unitary-and-nonlinear-quantum-generative-large-model-design]]","[[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]","[[mixture-of-loops-transformer]]","[[dylomo-dit-dynamic-looped-mixture-of-experts-diffusion-transform]]","[[rewirable-circuits-in-transformers-with-loom-attention]]","[[can-latent-reasoning-drive-llm-outputs-without-a-trace]]","[[head-dimension-matters-in-language-models-for-long-context-retri]]","[[fast-weights-recurrent-transformer]]","[[high-fidelity-image-matting-with-pixel-space-diffusion-transform]]","[[hog-wam-improving-visual-robustness-through-future-gradient-pred]]","[[unlocking-the-power-of-loops-in-pretrained-llms-with-loop-residu]]","[[maliang-painting-playable-game-worlds-from-numbers]]","[[what-is-redundant-at-high-resolution-efficient-attention-and-fee]]","[[rectifying-latent-dynamics-inside-looped-transformers]]","[[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]]","[[aliceai-foundation-80b-a3b-base]]"]
updated: "2026-11-30"
contradictions: 0
---
# Transformers and attention

## Synthesis
Recent playable video generation systems use a simulator to update the game state and a video model to render it [[maliang-painting-playable-game-worlds-from-numbers]]. Multi-scale architectures are widely adopted in all-in-one image restoration (AIO-IR) to capture larger-scale context at low-resolution stages and refine details at high-resolution stages [[what-is-redundant-at-high-resolution-efficient-attention-and-fee]]. Loop-ed transformers iteratively refine token representations in the hidden space, providing a promising way for latent reasoning [[rectifying-latent-dynamics-inside-looped-transformers]] and reuse one block of shared weights along the depth of the network [[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]]. The AliceAI-Foundation-80B-A3B-Base model, an 80B-parameter mixture-of-experts with ~3B active parameters, achieves state-of-the-art zero-shot reasoning and Russian factual benchmarks, outperforming larger models [[aliceai-foundation-80b-a3b-base]].

## Sources
- [[attention-is-all-you-need]] — Reaches 28.4 BLEU on WMT 2014 English-to-German, beating prior best results including ensembles by over 2 BLEU.
- [[state-space-attention-learning-context-dependent-memory-retentio]] — On our retrieval and reasoning benchmarks, SSA matches or comes within a few points of full attention on most tasks, far outperforms a Tran…
- [[reconsolidatable-streaming-3d-reconstruction]] — Achieves state‑of‑the‑art performance on 9 settings across 7 datasets
- [[a-quantum-duality-for-grokking-transformers]] — ETOC predicts the onset of Grokking in real time
- [[non-unitary-and-nonlinear-quantum-generative-large-model-design]] — The inference executions on the quantum hardware verify our model's 300-1000 times speed-up, and the measurements on the sequence-to-sequen…
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]] — Gated DeltaNet-2 (GDN-2) introduces independent channel-wise control over erasure and writing, enhancing state-update expressiveness and in…
- [[mixture-of-loops-transformer]] — In 400B-token pretraining, U-MoLT outperforms OLMo3 across 700M/1.
- [[dylomo-dit-dynamic-looped-mixture-of-experts-diffusion-transform]] — On ImageNet 256times256, DyLoMo-DiT reduces FID by 11-24% relative to DiT and 36-56% relative to DiT-MoE at matched parameter and compute b…
- [[rewirable-circuits-in-transformers-with-loom-attention]] — Across model sizes and training token budgets in language modeling and downstream tasks, LoomFormer matches Transformers trained with over…
- [[can-latent-reasoning-drive-llm-outputs-without-a-trace]] — First, we show that a simple auxiliary loss allows models to solve a multi-step task latently at least 5x deeper than previously reported.
- [[head-dimension-matters-in-language-models-for-long-context-retri]] — Retrieval accuracy increases as head dimension grows while keeping model size constant
- [[fast-weights-recurrent-transformer]] — On FineWeb, learned refinement reduces validation loss significantly relative to FIFO-based recurrent Transformers at tested memory sizes u…
- [[high-fidelity-image-matting-with-pixel-space-diffusion-transform]] — Two lightweight calibration modules, LayerShift and High-Pass Refiner, further improve regional opacity accuracy and boundary fidelity.
- [[hog-wam-improving-visual-robustness-through-future-gradient-pred]] — We evaluate four controlled observation corruptions through a visual-corruption extension of RoboTwin, termed RoboTwin-Plus; HOG-WAM achiev…
- [[unlocking-the-power-of-loops-in-pretrained-llms-with-loop-residu]] — Across 6 pretrained LLMs from 3 model families and 9 benchmarks, LoopRes delivers significant and consistent gains: at 2x compute, it impro…
- [[maliang-painting-playable-game-worlds-from-numbers]] — Our Native Numerical Conditioning method encodes this map with a 9.
- [[what-is-redundant-at-high-resolution-efficient-attention-and-fee]] — Combining these designs, HiGLR achieves state-of-the-art performance while delivering up to a 4.
- [[rectifying-latent-dynamics-inside-looped-transformers]] — We analyse the latent dynamics and identify two potential causes for this phenomenon: 1) an excessively large update in the first loop dire…
- [[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]] — Meanwhile, because a looped model produces an output after every loop, we also construct loop guidance between the outputs of different loo…
- [[aliceai-foundation-80b-a3b-base]] — 88.7% pass@8 on IMO-AnswerBench

## Tensions
- None noted yet.

## Related concepts
- [[architecture]]
- [[memory]]
- [[reconsolidation-mechanism]]
- [[quantum]]
- [[long-context]]
- [[dit]]
- [[reasoning]]
- [[rag]]
- [[llms]]
- [[shared-weights]]
