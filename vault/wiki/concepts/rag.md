---
concept: "Retrieval-augmented generation"
aliases: ["rag","retrieval-augmented generation","retrieval augmented generation"]
summary: "In document QA, a five-layer pipeline contrasts sparse BM25 and dense dual-encoder retrieval, uses approximate nearest-neighbour vector search, and outputs ans…"
sources: ["[[lost-in-the-middle]]","[[retrieval-augmented-generation]]","[[self-rag]]","[[ca-rag-constraint-aligned-retrieval-for-structurally-faithful-lo]]","[[on-the-computational-complexity-of-retrieval-augmented-generatio]]","[[privacy-aware-adaptive-client-selection-for-federated-retrieval]]","[[a-single-pass-captures-the-gain-of-document-assessment-in-retrie]]","[[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]]","[[more-informed-teachers-less-reliable-supervision-an-empirical-an]]","[[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]]","[[proxygenbench-benchmarking-proxy-guided-video-generation]]","[[3agamefactory-motion-agentic-rigging-and-reliable-complex-motion]]","[[evaluating-retrieval-augmented-large-language-models-for-causal]]","[[maco-rl-scaling-agent-capabilities-with-mixed-task-reinforcement]]","[[shownow-fine-grained-speculative-streaming-for-responsive-world]]","[[improving-and-expanding-video-editing-capabilities-without-video]]","[[embo-harness-towards-understanding-frontier-model-as-policy-harn]]","[[explicit-style-extraction-for-personalized-long-form-text-genera]]","[[leap-lean-as-policy-for-verifiable-robot-control]]","[[intrinsic-layers-unifying-amodal-layering-and-intrinsic-decompos]]","[[imfpo-improving-mean-flow-policy-optimization-with-drift-aware-v]]","[[mediastormbench-cameralog-can-multimodal-models-identify-a-camer]]","[[hog-wam-improving-visual-robustness-through-future-gradient-pred]]","[[a-comparative-reproducibility-study-of-jev-and-leading-reranking]]","[[wiser-rl-a-wake-sleep-learning-mechanism-for-robot-reinforcement]]","[[what-a-forecasting-leaderboard-can-establish-resolution-reportin]]","[[maliang-painting-playable-game-worlds-from-numbers]]","[[wemm-ecom-advancing-multimodal-content-understanding-for-wechat]]","[[trio-task-refinement-with-individual-optimization-for-retrieval]]","[[jeveration-system-one-models-now-generate]]","[[unicorn-a-benchmark-for-unified-compression-and-reranking]]","[[foundsurface-feedforward-ray-based-3d-scene-surface-reconstructi]]","[[recon-toward-balanced-learning-under-inter-context-and-context-m]]","[[alv-advancing-whole-body-intelligence-in-reverse-from-action-to]]","[[fiatlux-video-relighting-with-lightgrams-and-reciprocal-illumina]]","[[markov-metrical-task-systems]]","[[shieldrag-a-robust-rag-defense-framework-against-complex-corpus]]","[[habi-12k-a-synthetic-indoor-world-dataset]]","[[beyond-the-happy-path-generalizing-robot-world-models-from-simul]]","[[retrieval-augmented-generation-for-document-question-answering-a]]","[[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]]","[[beyond-top-k-retrieval-evidence-placement-for-long-context-retri]]"]
updated: "2026-11-30"
contradictions: 0
---
# Retrieval-augmented generation

## Synthesis
In document QA, a five-layer pipeline contrasts sparse BM25 and dense dual-encoder retrieval, uses approximate nearest-neighbour vector search, and outputs answers via a Streamlit UI [[retrieval-augmented-generation-for-document-question-answering-a]]. For code generation, a survey examines repository-level tasks, describing a dynamic retrieve-generate loop and a unified framework that classifies methods by retrieval substrate, control regime, and evaluation setting, while noting scalability, reliability, and efficiency challenges [[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]]. Recent work shows that placing the most relevant document first (RelPos1) in long-context retrieval boosts QA performance by 0.110-0.245 points and correctness by 4.41-7.55 pp, matching reranking methods without extra computation [[beyond-top-k-retrieval-evidence-placement-for-long-context-retri]]. These studies highlight RAG’s versatility across text and code, emphasizing robust retrieval and iterative generation loops.

## Sources
- [[lost-in-the-middle]] — Accuracy follows a U-shaped curve over the position of the relevant document in multi-document QA.
- [[retrieval-augmented-generation]] — RAG sets the state of the art on three open-domain QA benchmarks: Natural Questions, WebQuestions and CuratedTrec.
- [[self-rag]] — Self-RAG 7B and 13B outperform ChatGPT and retrieval-augmented Llama2-chat on open-domain QA, reasoning and fact verification.
- [[ca-rag-constraint-aligned-retrieval-for-structurally-faithful-lo]] — Precision@6 improves from 0.5268 to 0.5692
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]] — Exact fitting is ET‑R-complete via reduction to exact nonnegative matrix factorization
- [[privacy-aware-adaptive-client-selection-for-federated-retrieval]] — Selecting 3 of 10 clients reduces recipients by 70%
- [[a-single-pass-captures-the-gain-of-document-assessment-in-retrie]] — One relevance judgment per document yields comparable performance to more complex assessment pipelines
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]] — Provides five experiment configurations labeled P0‑P4
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]] — Across three complete development sets and three seeds, adding gold evidence does not reliably improve OPD; on HotpotQA, it reduces F1 by 2.
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]] — However, existing System-1 decision models risk disrupting visual-semantic representations through reused vocabulary tokens, struggle to ca…
- [[proxygenbench-benchmarking-proxy-guided-video-generation]] — Structural proxies, such as animated 3D blockouts, guide generation by specifying scene layout, motion, camera behavior, and event order.
- [[3agamefactory-motion-agentic-rigging-and-reliable-complex-motion]] — Animating arbitrary 3D assets from instructions requires both structural inference and motion control, yet existing motion benchmarks mostl…
- [[evaluating-retrieval-augmented-large-language-models-for-causal]] — Results show that retrieval improves performance on the metabolic power task but does not outperform retrieval-free reasoning on the gait k…
- [[maco-rl-scaling-agent-capabilities-with-mixed-task-reinforcement]] — Despite its appeal, scaling MixRL poses significant challenges in achieving stable and efficient mixed-task learning, effectively allocatin…
- [[shownow-fine-grained-speculative-streaming-for-responsive-world]] — On a single H100, our 5B model sustains 480p generation at 16 fps with eight prepared futures.
- [[improving-and-expanding-video-editing-capabilities-without-video]] — We introduce Image-to-Video Transfer (I2VT), which improves pretrained video editors and expands them to new editing tasks using an image e…
- [[embo-harness-towards-understanding-frontier-model-as-policy-harn]] — On RoboLab-120, Embo-Harness achieves an 83.
- [[explicit-style-extraction-for-personalized-long-form-text-genera]] — We introduce StylePrism, a taxonomy of 28 stylistic aspects in seven categories, and SP-Refine, an inference-time method that makes style e…
- [[leap-lean-as-policy-for-verifiable-robot-control]] — We introduce LEAP (Lean-as-Policy), in which a language-model agent writes the feasible set of a task as a Lean 4 action family over a shar…
- [[intrinsic-layers-unifying-amodal-layering-and-intrinsic-decompos]] — It handles transparent and emissive object interactions without explicit target-scene geometry or lighting, which conventional rendering of…
- [[imfpo-improving-mean-flow-policy-optimization-with-drift-aware-v]] — Flow-based generative policies offer expressive action modeling for embodied control, yet achieving efficient one-step generation under rew…
- [[mediastormbench-cameralog-can-multimodal-models-identify-a-camer]] — Across 11 models, real-footage accuracy barely exceeds always guessing the most frequent curve; when the correct option is removed, models…
- [[hog-wam-improving-visual-robustness-through-future-gradient-pred]] — We evaluate four controlled observation corruptions through a visual-corruption extension of RoboTwin, termed RoboTwin-Plus; HOG-WAM achiev…
- [[a-comparative-reproducibility-study-of-jev-and-leading-reranking]] — Large Language Models achieve state-of-the-art effectiveness in zero-shot document reranking, but their reliance on autoregressive text gen…
- [[wiser-rl-a-wake-sleep-learning-mechanism-for-robot-reinforcement]] — We introduce WISER-RL ({W}ake--sleep policy improvement loop, {I}mitation, and {S}elective {E}xperience {R}eplay), a composite reinforcemen…
- [[what-a-forecasting-leaderboard-can-establish-resolution-reportin]] — GIFT-Eval resolves 6.
- [[maliang-painting-playable-game-worlds-from-numbers]] — Our Native Numerical Conditioning method encodes this map with a 9.
- [[wemm-ecom-advancing-multimodal-content-understanding-for-wechat]] — We present WeMM-Ecom, a family of multimodal large language models that deliver frontier e-commerce capabilities while achieving state-of-t…
- [[trio-task-refinement-with-individual-optimization-for-retrieval]] — This paper studies retrieval-augmented generation (RAG), which leverages external knowledge to improve the performance of language models.
- [[jeveration-system-one-models-now-generate]] — Experiments show that Jeveration generates a 512x512 image in 78 ms, up to 122x faster than existing unified models, while maintaining comp…
- [[unicorn-a-benchmark-for-unified-compression-and-reranking]] — The second-tier, integration testing, evaluates reranking and compression over a fixed retrieval pool spanning 17 datasets, 10 domains, and…
- [[foundsurface-feedforward-ray-based-3d-scene-surface-reconstructi]] — Accurate 3D surface reconstruction from unposed images remains a fundamental challenge in computer vision.
- [[recon-toward-balanced-learning-under-inter-context-and-context-m]] — Reinforcement Learning with Verifiable Rewards (RLVR) has emerged as a standard approach to address such conflicts.
- [[alv-advancing-whole-body-intelligence-in-reverse-from-action-to]] — Experiments show that ALV generates realistic motions with strong execution robustness across trackers, perturbations, and long horizons, w…
- [[fiatlux-video-relighting-with-lightgrams-and-reciprocal-illumina]] — By driving both real-time shader previews and generative conditioning, lightgrams enable rapid iteration across diverse light types and 3D…
- [[markov-metrical-task-systems]] — We first consider the case of requests drawn IID from an unknown distribution, and then extend the model to requests generated by a finite-…
- [[shieldrag-a-robust-rag-defense-framework-against-complex-corpus]] — Retrieval-augmented generation (RAG) improves the factuality of language models by grounding their responses in external knowledge, but it…
- [[habi-12k-a-synthetic-indoor-world-dataset]] — We introduce HABI-12K, a large-scale synthetic dataset for scene-level 3D learning, comprising 12,081 indoor scenes across 15 major categor…
- [[beyond-the-happy-path-generalizing-robot-world-models-from-simul]] — Across five pretrained action-conditioned models, object-motion error is at most 10.
- [[retrieval-augmented-generation-for-document-question-answering-a]] — BM25 sparse retrieval and dense dual‑encoder embeddings are compared for relevance
- [[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]] — No quantitative performance numbers are reported in the abstract
- [[beyond-top-k-retrieval-evidence-placement-for-long-context-retri]] — RelPos1 improves overall score by 0.110–0.245 over GPT selection

## Tensions
- None noted yet.

## Related concepts
- [[long-context]]
- [[evaluation]]
- [[retrieval]]
- [[self-reflection]]
- [[topic-modeling]]
- [[privileged-opd]]
- [[agents]]
- [[video-generators]]
- [[reinforcement-learning]]
- [[video-generation]]
- [[image-editor]]
- [[robot-policies]]
- [[language-model]]
- [[embodied-control]]
- [[transformers]]
- [[foundation-model]]
- [[dense-model]]
- [[parallel-prediction]]
- [[prompt-compression]]
- [[unposed-images]]
- [[memory]]
- [[robotic-manipulation]]
- [[video-relighting]]
- [[static-baseline]]
- [[code-generation]]
