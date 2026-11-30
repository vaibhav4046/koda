# Friday reading brief — week of Mon 30 Nov

Rebuilt Mon 30 Nov 16:36 by the briefer. It is rebuilt after every run and guaranteed once every Friday.

## Due this week
- **Wed 2 Dec** Read for seminar: long-context failure modes (reading)
  - Read [[lost-in-the-middle]], [[longllmlingua]]
- **Fri 4 Dec** Essay 2: When does retrieval beat long context? (assignment)
  - Read [[memgpt]] by Mon 30 Nov
  - Read [[shared-kv-heads-sliding-windows-and-vocabulary-size-measured-mem]] by Tue 1 Dec
  - Read [[retrieval-augmented-generation-for-document-question-answering-a]] by Wed 2 Dec
  - Read [[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]] by Thu 3 Dec
- **Sat 5 Dec** Problem set 3: retrieval-augmented QA (assignment)
  - Read [[retrieval-augmented-generation]], [[self-rag]]

## New this week
### Mon 30 Nov 12:46 · cli run
- [[dmtp-a-better-first-token-for-block-drafting-via-mtp]] - Speculative decoding accelerates Large Language Model (LLM) inference by verifying lightweight draft proposals in parallel.
- [[state-space-attention-learning-context-dependent-memory-retentio]] - Standard attention's key-value cache grows linearly with context length.
- [[ree-a-scientific-research-entrance-exam-for-ai-agents]] - Autonomous research agents are emerging as a promising approach to scientific problem-solving across disciplines, owing to their growing ability to improve a solution through repeated experiments.

### Mon 30 Nov 12:54 · manual run on "retrieval augmented generation"
- [[kvae-30-extending-tokenizers-capabilities-with-latent-alignment]] - KVAE-3.0 introduces tokenizers for audio, image, and video that produce compact latent spaces and achieve higher quality generation than existing VAEs.
- [[reconsolidatable-streaming-3d-reconstruction]] - LingBot-Map 2.0 adds a Geometric Context Reconsolidation mode that periodically re‑processes keyframes with bidirectional attention, eliminating drift without offline refinement.
- [[reelcodebench-can-frontier-llms-edit-what-they-rebuild]] - ReelCodeBench evaluates how well large language models can reconstruct videos from pixels as code and then edit that code per natural-language instructions, revealing that even top models retain only about 60% of intended edits.

### Mon 30 Nov 13:01 · cli run on "retrieval augmented generation"
- [[ca-rag-constraint-aligned-retrieval-for-structurally-faithful-lo]] - CA-RAG adds ontology‑derived structural constraints to retrieval queries, boosting evidence relevance for compliance‑sensitive long‑form generation.
- [[gui-jev-grounded-action-selection-for-fast-gui-automation]] - GUI-JEV predicts executable GUI actions in a single pass from screenshots, achieving high accuracy and low latency on benchmarks.
- [[g-skill-graph-grounded-skill-evolution-for-agentic-reinforcement]] - Equipping large language model agents with reusable skills improves exploration and generalization in agentic reinforcement learning.

### Mon 30 Nov 13:02 · cli run on "retrieval augmented generation"
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]] - The paper proves that exactly fitting a stochastic retrieval-augmented generation model to a rational query-answer table is generally as hard as the existential theory of the reals, but becomes NP‑complete under limited corpus constraints and polynomial in several restricted cases.
- [[save-wam-speculative-action-verification-with-environment-feedba]] - SAVE-WAM adds a training‑free verification step to asynchronous robot policy inference, closing the loop with fresh observations to reject deviating action drafts, boosting success rates while keeping most latency benefits.
- [[effects-of-structural-reward-shaping-on-biophysical-properties-i]] - RL fine‑tuning of PlasmidGPT using a biologically‑motivated reward boosts quality‑control pass rate to 71.6%, far above the pretrained (4.3%) and SFT (11.0%) baselines.

### Mon 30 Nov 13:02 · cli run on "retrieval augmented generation"
- [[privacy-aware-adaptive-client-selection-for-federated-retrieval]] - PACS-FedRAG selects a subset of clients for federated retrieval, cutting query recipients by 70% but achieving modest evidence overlap (0.372) and answer accuracy (0.287).
- [[a-single-pass-captures-the-gain-of-document-assessment-in-retrie]] - A single relevance judgment per document captures most of the benefit of document assessment in retrieval-augmented generation, making extra LLM calls unnecessary.
- [[energy-optimal-retrieval-depth-in-retrieval-augmented-generation]] - The paper studies how deep retrieval should be in retrieval‑augmented generation to minimize energy use, releasing experiment configs, metadata, and analysis scripts.

### Mon 30 Nov 13:10 · manual run
- [[identifiability-of-latent-variable-models-with-flexible-latent-d]] - Exact identifiability of latent variable models with unknown flexible latent distributions fails almost everywhere, but the ambiguity shrinks super‑polynomially with more observed variables, allowing reliable estimation.
- [[semantic-sound-separation-with-latent-mixture-invariant-training]] - Latent MixIT learns source‑specific semantic embeddings from unlabeled mixtures, enabling prompt‑free, semantically grounded audio separation and zero‑shot audio‑text retrieval.
- [[multilevel-latent-class-analysis-with-the-latents-r-package]] - The paper describes multilevel latent class analysis (LCA) using the latents R package, which groups individuals into latent classes based on categorical item-response probabilities.

### Mon 30 Nov 13:11 · schedule run on "cs.CL"
- [[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]] - The study analyzes how disfluencies and articulatory imprecision in spontaneous speech affect ASR accuracy across 13 male speakers of non‑standard British English, revealing significant speaker‑level variability.

### Mon 30 Nov 14:00 · cli run on "long context"
- [[measuring-and-charging-for-retained-context-in-long-context-llm]] - The paper proposes a three‑layer framework to bill long‑context LLM usage based on content relevance rather than raw token position, showing that relevance dominates cost and that caching can cut compute dramatically.
- [[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]] - The paper critiques Belcak et al.'s claim that long contexts are unnecessary, showing their own baselines still use thousands of tokens and that cost savings are context‑dependent and often offset by higher nominal costs.
- [[muq-lc-long-context-music-representation-adaptation-for-guzheng]] - MuQ-LC adapts a pretrained MuQ encoder with longer, overlapping context and a separate onset head to improve guzheng technique detection, raising frame macro-F1 to 88.11% and event macro-F1 to 81.06%.

### Mon 30 Nov 14:05 · manual run on "long context retrieval"
- [[unreal-unifying-retrieval-and-long-context-with-a-single-model]] - UNREAL adds <500K parameters to a frozen LLM to internally select evidence, boosting retrieval recall and long‑context task performance while cutting compute.
- [[head-dimension-matters-in-language-models-for-long-context-retri]] - Wider attention heads improve long-context retrieval performance without hurting pretraining loss or short-context tasks.
- [[rethinking-retrieval-in-the-long-context-era-training-free-seman]] - The paper presents a training‑free semantic‑tree framework that selects and organizes parts of a full document to improve QA performance, cutting context length by over half while boosting accuracy.

### Mon 30 Nov 14:12 · manual run on "speculative decoding"
- [[specgui-co-designing-phase-specialised-speculative-decoding-and]] - SpecGUI speeds up VLM-based GUI agents by using phase-specialised speculative decoding and drafter‑guided visual token pruning, achieving up to 3.35× faster decoding while keeping accuracy high.
- [[speculate-in-the-right-order-efficient-self-speculative-decoding]] - The paper introduces Speculation-Aware Ordering (SAO), a training‑free way to reorder token generation for self‑speculative decoding, boosting speed and quality of autoregressive image generation.
- [[parallel-parallel-speculative-decoding]] - PaPaSpec runs a multi-layer latent‑conditioned drafter in parallel with verification, eliminating drafting latency and boosting inference speed.

### Mon 30 Nov 14:22 · manual run on "multimodal reasoning"
- [[from-language-to-world-states-a-survey-of-world-models-in-multim]] - The survey reviews how world-model state representations enhance multimodal reasoning by enabling continuous environment updates and future simulations, complementing language-based approaches.
- [[pencil-physics-sota-multimodal-reasoning-telemetry]] - The paper proposes a state-of-the-art multimodal reasoning system called Pencil Physics, aiming to improve AI's ability to handle quantum and duality concepts.
- [[wait-which-look-should-multimodal-reasoning-models-believe]] - Multimodal reasoning models often rely on their latest visual clue, even if earlier clues are correct, but a post‑hoc conflict detector (PINC) that flags contradictory clues and prompts further reasoning improves accuracy.

### Mon 30 Nov 14:35 · assignment run on "retrieval-augmented generation long context"
- [[retrieval-augmented-generation-for-document-question-answering-a]] - The paper reviews Retrieval‑Augmented Generation (RAG) for document QA, detailing sparse (BM25) and dense (dual‑encoder) retrieval, vector search, re‑ranking, and generation integration, and proposes a five‑layer system for PDF‑based QA.
- [[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]] - The survey reviews Retrieval‑Augmented Code Generation methods for repository‑level tasks, emphasizing a dynamic retrieve‑generate loop and a unified framework for analysis.
- [[beyond-top-k-retrieval-evidence-placement-for-long-context-retri]] - Placing the most relevant document first (RelPos1) significantly boosts long-context QA performance, matching reranking methods without extra computation.

### Mon 30 Nov 14:58 · manual run
- [[language]] - The chapter critiques the view of language as a countable, uniform entity by showing how temporal factors—both lived time and digital translation tools—reshape migrants' language experiences in Finland.
- [[aliceai-foundation-80b-a3b-base]] - AliceAI-Foundation-80B-A3B-Base is an 80B‑parameter mixture‑of‑experts model with ~3B active parameters that achieves state‑of‑the‑art zero‑shot reasoning and Russian factual benchmarks, outperforming larger models.
- [[pocketrl-training-a-7b-language-model-with-reinforcement-learnin]] - PocketRL trains a 7B language model with RL on a single RTX 5090 in under 8 hours for $4.71 by compressing gradients with ActGRA and using 16-bit weights plus extra precision, cutting memory by 84%.

### Mon 30 Nov 15:50 · cli run
- [[iris-content-guard-conversation-review-at-scale]] - Iris Content Guard is a lightweight, open-weight safety classifier that scores user requests and assistant responses across 14 harm categories in one forward pass, achieving ~89% F1 while using far less compute than alternatives.
- [[monitoring-activations-for-real-time-detection-of-cyber-misuse]] - Iris Cyber Probe (ICP) is a tiny recurrent classifier that monitors LLM activations per token, achieving 93.1% detection of harmful cyber‑misuse while adding only 0.6% latency.
- [[formalizing-a-syntax-directed-graph-rewriting-language-in-rocq]] - Graph rewriting has emerged as a computational paradigm for handling dynamically evolving graph structures, which play an increasingly central role in programming and modeling languages.

### Mon 30 Nov 16:03 · mcp run on "long context"
- [[beyond-context-length-characterising-the-difficulty-of-long-cont]] - The paper introduces three factors—evidence scope, evidence dispersion, and reasoning depth—that better explain difficulty of long‑context reasoning than context length alone, and shows they strongly predict model performance on a new 6,550‑item QA benchmark (LURCH).
- [[closed-form-weight-edits-for-long-context]] - The authors edit 453 M weights of a 30 B‑parameter model so it can handle up to 1 M tokens, matching a sibling trained on 262 k tokens, without any gradient updates.
- [[auditing-and-adapting-knnguard-for-long-context-prompts]] - The paper identifies why kNNGuard fails on long prompts and proposes three training‑free fixes that restore performance, especially for content‑moderation tasks.

### Mon 30 Nov 16:12 · manual run
- [[cogact2-pretraining-simple-vision-language-action-models-for-str]] - CogACT2 is a simple 2.4 B‑parameter vision‑language‑action model that, with extensive pretraining and the ImageAct supervision technique, outperforms many state‑of‑the‑art models on simulation benchmarks and three real‑robot manipulation tasks.
- [[note-on-language]] - No substantive content provided to summarize.
- [[a-proactive-longitudinal-clinical-agent-for-icu-monitoring]] - ICUGuardian, a multi‑agent LLM system with chronological memory, outperforms rule‑based and single‑agent baselines in ICU monitoring, achieving higher recall and fewer false alerts.

### Mon 30 Nov 16:36 · cli run on "language"
- [[learning-to-persist-in-visual-search]] - Persistent Exploration trains vision-language models to keep searching after failures, boosting hard visual search accuracy from 50% to 66%.
- [[the-role-of-recurrent-memory-in-event-based-vision]] - The paper extends recurrent event‑camera detectors by using a 60× longer backpropagation horizon and decoupled temporal modules, achieving state‑of‑the‑art detection on Gen1 and 1Mpx datasets.
- [[puns-lost-in-translation-a-location-based-measure-and-benchmark]] - The paper presents a new English‑French pun dataset and a location‑based metric that better captures whether translations preserve the pun, aligning with human judgments better than BLEU or LLM judges.

### Added by hand or import
- [[reading-pack-lets-build-gpt-from-scratch-in-code-spelled-out-mx3f85f3]] - 5-minute reading pack for Let's build GPT: from scratch, in code, spelled out.
- [[reading-pack-deep-residual-learning-for-image-recognition]] - 5-minute reading pack for Deep Residual Learning for Image Recognition
- [[very-deep-convolutional-networks-for-large-scale-image-recogniti]] - The paper shows that increasing convolutional network depth to 16‑19 layers with 3×3 filters markedly improves large‑scale image recognition performance, achieving 1st and 2nd place in ImageNet 2014 and state‑of‑the‑art results on other datasets.
- [[deep-residual-learning-for-image-recognition]] - Deeper neural networks are more difficult to train. We present a residual learning framework to ease the training of networks that are substantially deeper than those used previously. We explicitly re
- [[reading-pack-lets-build-gpt-from-scratch-in-code-spelled-out-mx3f7t05]] - 5-minute reading pack for Let's build GPT: from scratch, in code, spelled out.
- [[bert-pre-training-of-deep-bidirectional-transformers-for-languag]] - BERT pre-trains deep bidirectional Transformers on unlabeled text and fine‑tunes with a single output layer to achieve state‑of‑the‑art results on many NLP benchmarks.
- [[reading-pack-lets-build-gpt-from-scratch-in-code-spelled-out-mx3f6w3z]] - 5-minute reading pack for Let's build GPT: from scratch, in code, spelled out.
- [[mimo-audio-audio-language-models-are-few-shot-learners]] - MiMo-Audio scales pretraining to >100 million hours, enabling few-shot audio task learning and achieving open-source SOTA on multiple audio understanding and generation benchmarks.
- [[reading-pack-lets-build-gpt-from-scratch-in-code-spelled-out]] - 5-minute reading pack for Let's build GPT: from scratch, in code, spelled out.
- [[language-models-are-few-shot-learners-for-prognostic-prediction]] - The paper shows that transformer-based language models can outperform traditional machine learning methods for prognostic prediction in immunotherapy, especially in few‑shot settings across multiple cancers.
- [[lets-build-gpt-from-scratch-in-code-spelled-out]] - We build a Generatively Pretrained Transformer (GPT), following the paper "Attention is All You Need" and OpenAI's GPT-2 / GPT-3. We talk about connections to ChatGPT, which has taken the world by sto
- [[ternix-learning-and-deploying-ternary-language-models-with-share]] - Ternix-9B is a ternary language model that matches 76.9% of its BF16 teacher’s performance while fitting in a 2.53 GB weight file and running at 32.19–51.85 tokens/s on CPUs.
- [[vericache-turning-lossy-kv-cache-into-lossless-llm-inference]] - The large size of the KV cache has become a major bottleneck for serving LLMs with increasing context lengths.
- [[oaken-fast-and-efficient-llm-serving-with-online-offline-hybrid]] - Modern Large Language Model (LLM) serving system batches multiple requests to achieve high throughput, while batching attention operations is challenging, rendering memory bandwidth a critical bottleneck.
- [[long-context-compression-with-activation-beacon]] - Long context compression is a critical research problem due to its significance in reducing the high computational and memory costs associated with LLMs.
- [[depthkv-layer-dependent-kv-cache-pruning-for-long-context-llm-in]] - Long-context reasoning is a critical capability of large language models (LLMs), enabling applications such as long-document understanding, summarization, and code generation.
- [[llm-as-a-judge-rapid-evaluation-of-legal-document-recommendation]] - The evaluation bottleneck in recommendation systems has become particularly acute with the rise of Generative AI, where traditional metrics fall short of capturing nuanced quality dimensions that matter in specialized domains like legal research.
- [[agent-unirag-a-trainable-open-source-llm-agent-framework-for-uni]] - This paper presents a novel approach for unified retrieval-augmented generation (RAG) systems using the recent emerging large language model (LLM) agent concept.
- [[compressing-kv-cache-for-long-context-llm-inference-with-inter-l]] - The rapid expansion of context windows in Large Language Models (LLMs) enables complex long-document tasks, but dramatically increases inference memory usage due to linear KV cache growth.
- [[kvtuner-sensitivity-aware-layer-wise-mixed-precision-kv-cache-qu]] - KV cache quantization can improve Large Language Models (LLMs) inference throughput and latency in long contexts and large batch-size scenarios while preserving LLMs effectiveness.
- [[adaserve-accelerating-multi-slo-llm-serving-with-slo-customized]] - Modern large language model (LLM) applications exhibit diverse service-level objectives (SLOs), from low-latency requirements in interactive coding assistants to more relaxed constraints in data wrangling tasks.
- [[tokendance-scaling-multi-agent-llm-serving-via-collective-kv-cac]] - Multi-agent LLM applications organize execution in synchronized rounds where a central scheduler gathers outputs from all agents and redistributes the combined context.
- [[kv-cache-transform-coding-for-compact-storage-in-llm-inference]] - Serving large language models (LLMs) at scale necessitates efficient key-value (KV) cache management.
- [[cxl-speckv-a-disaggregated-fpga-speculative-kv-cache-for-datacen]] - Large Language Models (LLMs) have revolutionized natural language processing tasks, but their deployment in datacenter environments faces significant challenges due to the massive memory requirements of key-value (KV) caches.
- [[seminar-notes-on-context-rot]] - Our seminar discussed how long prompts degrade answer quality. Retrieval that keeps the relevant passage near the start of the prompt helped most.
- [[envisioning-agentic-robotics-a-new-era-of-robotic-systems]] - The release of GPT-6 Astra marks the emergence of a new paradigm in robotics: agentic robotics.
- [[beyond-the-happy-path-generalizing-robot-world-models-from-simul]] - Robot world models are increasingly used to evaluate and plan policies, yet robot training data are dominated by successful demonstrations.
- [[comparing-dialogue-management-strategies-with-a-modular-platform]] - Voting Advice Applications (VAAs) rely on questionnaires to recommend parties or candidates to voters.
- [[learning-video-foresight-reasoning-from-unlabeled-videos-via-on]] - Video foresight reasoning requires vision-language models to anticipate future events or next actions from currently observed videos.
- [[multimodal-generative-quantum-circuit-optimization-with-verifier]] - Quantum circuit optimization replaces a circuit with an equivalent one using fewer costly operations: two-qubit gates, which dominate error on noisy hardware, and non-Clifford $T$ gates, which dominate fault-tolerant overhead.
- [[compass-bridging-agentic-reasoning-and-dexterous-policies-via-co]] - Everyday manipulation requires both reasoning and dexterity.
- [[phase-aware-monte-carlo-tree-search-with-llm-guided-proposal-for]] - Physical design tuning must search a large parameter space under a limited budget of expensive full-flow executions.
- [[to-optimize-or-not-to-optimize-when-input-optimization-helps-and]] - LLM agents consume heterogeneous requests, retrieved evidence, and interaction histories whose usefulness depends on how they are prepared for the task.
- [[embodied-harness-towards-recursive-self-improvement-for-robotic]] - Vision-language model (VLM)-based agents offer a promising approach to robotic manipulation, yet remain limited by inadequate memory organization, uncertain failure attribution, and limited reuse of execution experience.
- [[habi-12k-a-synthetic-indoor-world-dataset]] - We introduce HABI-12K, a large-scale synthetic dataset for scene-level 3D learning, comprising 12,081 indoor scenes across 15 major categories and 75 minor categories.
- [[shieldrag-a-robust-rag-defense-framework-against-complex-corpus]] - Retrieval-augmented generation (RAG) improves the factuality of language models by grounding their responses in external knowledge, but it also exposes them to corpus poisoning attacks.
- [[markov-metrical-task-systems]] - We study Metrical Task Systems, a broad class of problems in online algorithms, under a model where input requests are generated by a stochastic process.
- [[rodel-role-decoupled-learning-for-context-distillation]] - Context distillation converts the token memory of large language models (LLMs), such as a document in the context, into parametric memory stored in model parameters.
- [[aichipbench-benchmarking-llm-agents-for-automated-ai-accelerator]] - A language-model decoder carries state between decoding steps, and in hardware a wrong state update can leave the current token correct and corrupt the output several tokens later, so a design can pass output tests and still be wrong.
- [[-bench-benchmarking-multi-user-task-completion-in-shared-interac]] - Voice agents in shared spaces must satisfy interdependent multi-user requests while upholding per-user authority, privacy, and task constraints.
- [[fiatlux-video-relighting-with-lightgrams-and-reciprocal-illumina]] - Video relighting enables creators to reshape the mood and visual emphasis of captured footage.
- [[alv-advancing-whole-body-intelligence-in-reverse-from-action-to]] - Vision-language-action and world-action models have advanced robotic manipulation by learning from large-scale demonstrations.
- [[shared-kv-heads-sliding-windows-and-vocabulary-size-measured-mem]] - Three widely used 7B-class language models, original LLaMA 7B, Mistral 7B v0.
- [[recon-toward-balanced-learning-under-inter-context-and-context-m]] - In retrieval-augmented generation (RAG), knowledge conflicts arise when retrieved contexts disagree with each other or with the model's parametric memory.
- [[distill-to-loop-turning-pretrained-diffusion-transformers-into-l]] - Looped transformers reuse one block of shared weights along the depth of the network.
- [[seek-self-evolution-through-execution-knowledge-for-agentic-robo]] - General-purpose multimodal foundation models enable robots to adapt during deployment from observations and execution feedback, without task-specific demonstrations or training.
- [[delegate-or-pay-llm-agents-navigating-knowledge-graphs-with-deci]] - In agentic knowledge graph question answering (KGQA), an LLM agent finds the answer to a question by navigating the graph step by step, reading the relations of each entity it visits and the facts they lead to.
- [[what-makes-good-data-for-training-coding-agents-a-systematic-stu]] - Reinforcement learning (RL) trains coding agents on software tasks whose hidden tests decide the reward, yet task collections check these tests only against the reference fix.
- [[foundsurface-feedforward-ray-based-3d-scene-surface-reconstructi]] - Accurate 3D surface reconstruction from unposed images remains a fundamental challenge in computer vision.
- [[rectifying-latent-dynamics-inside-looped-transformers]] - Looped transformers iteratively refine token representations in the hidden space, providing a promising way for latent reasoning.
- [[unicorn-a-benchmark-for-unified-compression-and-reranking]] - Reranking and context compression are complementary strategies for identifying relevant document context in retrieval-augmented generation.
- [[ascendgym-a-cost-aware-kernel-optimization-benchmark-for-real-wo]] - Kernel optimization is essential for efficient large language model (LLM) training and inference on Ascend NPUs.
- [[latent-reasoning-in-continuous-space-for-unified-multimodal-mode]] - Unified Multimodal Models (UMMs) achieve remarkable success on diverse multimodal understanding and generation tasks, yet they still struggle to effectively leverage language-based chain-of-thought reasoning for image generation.
- [[longbanana-an-expert-verified-benchmark-for-long-context-multi-r]] - We introduce LongBanana, to our knowledge the first expert-designed and expert-verified benchmark for long-context multi-reference image synthesis in the age of agent-driven image generation.
- [[jeveration-system-one-models-now-generate]] - System One models such as Jev return decisions through fast, parallel prediction.
- [[loupe-reinforcing-knowledge-intensive-video-generation-agents]] - Knowledge-intensive video generation remains challenging because prompts often omit the facts, appearances, and temporal relationships required for accurate generation.
- [[memrsi-learning-self-improving-memory-agents-via-recursive-polic]] - Effective memory management enables personalized agents to use historical interactions and adapt to evolving user needs, and recent advances in reinforcement learning (RL) have opened new opportunities for learning memory management policies.
- [[trio-task-refinement-with-individual-optimization-for-retrieval]] - This paper studies retrieval-augmented generation (RAG), which leverages external knowledge to improve the performance of language models.
- [[collect-for-coverage-replay-with-evidence-adaptive-and-efficient]] - Fully online on-policy distillation (OPD) is costly for long-horizon agents because each update depends on fresh environment rollouts.
- [[wemm-ecom-advancing-multimodal-content-understanding-for-wechat]] - We present WeMM-Ecom, a family of multimodal large language models that deliver frontier e-commerce capabilities while achieving state-of-the-art general-purpose performance at their respective scales.
- [[coding4games-can-modern-coding-agents-play-modern-video-games]] - Games, especially modern AAA games, challenge language models to perceive complex scenes, control actions, and make decisions over long horizons.
- [[demystifying-the-autoresearch-harness-how-context-and-skills-sha]] - Autoresearch agents, which autonomously design, run, and refine experiments, are accelerating scientific progress, particularly in AI research.
- [[optimizing-locally-equivalent-graph-states-in-quantum-computing]] - In measurement-based quantum computation and quantum repeater networks, graph-structured quantum states called graph states play a central role as an essential resource.
- [[noise-threshold-for-learning-with-quantum-memory]] - A quantum memory can reduce exponentially the number of experiments needed to learn a physical process, but real memories are noisy.
- [[relay-readout-driven-early-stopping-and-visual-relay-for-multimo]] - Multi-agent collaboration has become an effective test-time paradigm for complex reasoning in vision-language models (VLMs), yet existing methods execute a fixed chain of agents on every input regardless of question difficulty.
- [[what-is-redundant-at-high-resolution-efficient-attention-and-fee]] - Multi-scale architectures are widely adopted in all-in-one image restoration (AIO-IR) to capture larger-scale context at low-resolution stages and refine details at high-resolution (HR) stages.
- [[maliang-painting-playable-game-worlds-from-numbers]] - Recent playable video generation systems use a simulator to update the game state and a video model to render it.
- [[prep-predictive-polymorphic-memory-for-long-form-egocentric-vide]] - Long-form memory is crucial for egocentric video understanding and its applications in augmented reality and robotics, since questions often hinge on what happened, who was involved, when, and where, minutes or hours earlier.
- [[llm-agent-performance-on-obfuscated-financial-data]] - Evaluating LLM agents in their ability to make prediction models for financial markets and manage capital is challenging.
- [[clover-35b-a3b-preview-technical-report]] - We introduce Clover-35B-A3B-Preview (Clover), a mixture-of-experts diffusion language model with 35 billion total parameters and 3 billion activated parameters, supporting thinking-mode generation.
- [[roboevo2-recursive-robot-self-improvement-via-harness-policy-co]] - Robots should adapt to unfamiliar environments and acquire new skills through interaction, then execute those skills efficiently with practice.
- [[what-a-forecasting-leaderboard-can-establish-resolution-reportin]] - A foundation model for time series is pretrained once and then asked to forecast series it has never seen, so the evidence for it is its score on held-out datasets.
- [[dsarena-evaluating-llms-as-data-science-agents-through-human-pre]] - Large language model (LLM)-based data science agents show strong potential for automating end-to-end analytical workflows, yet evaluating their performance remains challenging because real-world problems are open-ended and rarely have a single correct solution.
- [[wiser-rl-a-wake-sleep-learning-mechanism-for-robot-reinforcement]] - A robot learning from one human demonstration may rarely succeed on its own, leaving reinforcement learning (RL) with little reward feedback.
- [[mmpact-autonomous-multimodal-context-compaction-for-llm-agents]] - LLM agents rely on context compaction to condense accumulating interaction trajectories into concise summaries for continued task execution within context limits.
- [[a-comparative-reproducibility-study-of-jev-and-leading-reranking]] - Large Language Models achieve state-of-the-art effectiveness in zero-shot document reranking, but their reliance on autoregressive text generation makes them prohibitively slow and expensive for production search environments.
- [[vibeprevisbench-evaluating-agentic-coding-for-4d-scene-generatio]] - Controllable real-world video generation models can condition on a rendered graybox proxy video, which fixes layout, motion and camera.
- [[unlocking-the-power-of-loops-in-pretrained-llms-with-loop-residu]] - Looped Transformers iterate a shared block of layers to increase computation without adding parameters, offering stronger performance and test-time scaling.
- [[hog-wam-improving-visual-robustness-through-future-gradient-pred]] - World-action models jointly predict future observations and actions, yet visual corruption can disrupt the resulting policies.
- [[revisiting-llms-as-context-engineers]] - As large language models (LLMs) are used in more and more new tasks, context engineering becomes a fundamental method to efficiently steer LLMs by constructing instruction prompts or metadata without intensive training.
- [[mediastormbench-cameralog-can-multimodal-models-identify-a-camer]] - MediaStormBench is a multimodal benchmark for real-world film and television production, with each subset drawn from MediaStorm's day-to-day work.
- [[multi-scale-selective-state-space-memory-for-temporal-knowledge]] - Temporal knowledge graph (TKG) extrapolation forecasts future facts from strictly causal histories, where predictive cues span conflicting timescales: acute recent triggers, durable long-range regimes, and repeated subject-relation habits.
- [[chiparc-auditable-multi-agent-rtl-generation-repair-and-optimiza]] - Register-transfer level (RTL) code must be both functionally correct and physically efficient in timing, area, and energy, yet LLM-based RTL agents draft plausible designs without being able to certify correctness or reliably guide repair.
- [[partagent-agentic-3d-part-segmentation-via-expert-integration-an]] - Segmenting a 3D object into semantically meaningful parts requires joint reasoning about geometric structure and semantic context.
- [[beyond-code-and-pixels-co-generating-editable-and-visually-rich]] - Generating PPTX presentations is a structured task that requires semantic planning, visual composition, precise layout, and editability, motivating collaboration among specialized agents.
- [[videonexus-video-perception-beyond-the-reasoning-context]] - Understanding long videos requires locating evidence, resolving visual details, and integrating observations into an answer.
- [[high-fidelity-image-matting-with-pixel-space-diffusion-transform]] - Diffusion models have shown strong potential for image matting by transferring generative priors learned from large-scale pretraining.
- [[autopersona-continuous-personalization-injection-for-long-horizo]] - Personal assistant agents increasingly perform long-horizon tasks that require planning and tool use across multiple stages.
- [[fast-weights-recurrent-transformer]] - The key--value (KV) cache of softmax attention can be viewed as a nonlinear fast-weight network, yet standard sliding-window caching updates it through first-in-first-out (FIFO) replacement.
- [[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]] - Multi-page document vision-language models encode each page independently, creating a feature-level discontinuity at page boundaries: visual tokens are formed without access to content on adjacent pages, and the language model must reason over these page representations formed in isolation.
- [[meshaxiom-an-agent-native-3d-foundation-stack-for-programmable-w]] - Agents that build 3D worlds need assets they can inspect, edit and reuse through code, yet dense generators such as TRELLIS.
- [[imfpo-improving-mean-flow-policy-optimization-with-drift-aware-v]] - Flow-based generative policies offer expressive action modeling for embodied control, yet achieving efficient one-step generation under reward-driven policy optimization remains challenging.
- [[drbench-pro-a-knowledge-centric-benchmark-for-professional-deep]] - Deep research agents gather information from multiple sources and synthesize it into reports on complex, open-ended questions.
- [[intrinsic-layers-unifying-amodal-layering-and-intrinsic-decompos]] - Extracting editable object assets from a single image requires completing occluded regions, disentangling intrinsic properties, and removing object-induced background effects.
- [[leap-lean-as-policy-for-verifiable-robot-control]] - A manipulation task such as picking up a mug admits many valid actions: the mug can be grasped by its handle or its rim and lifted along countless paths.
- [[rtaq-reasoning-termination-aware-quantization-for-mixture-of-exp]] - Extreme low-bit post-training quantization is key to serving large-scale mixture-of-experts (MoE) language models, yet reasoning models quantized to around two bits often collapse on long-horizon reasoning tasks.
- [[telechat-to-xing4-advancing-frontier-agentic-models-on-domestic]] - We present Xing 4, a series of large language models that extends the TeleChat lineage through coordinated advances in model architecture and training infrastructure on Ascend.
- [[safe-quantum-stochastic-linear-bandits]] - We initiate the study of safe quantum stochastic linear bandits, in which a learner maximizes an unknown linear reward while satisfying unknown linear mean constraints at every interaction.
- [[explicit-style-extraction-for-personalized-long-form-text-genera]] - Personalized long-form generation asks a language model to write new text the way a specific user would.
- [[dont-sleep-keep-watch-proactive-perception-for-computer-use-agen]] - Computer-use agents (CUAs) built on vision-language models are increasingly entrusted with long-horizon tasks in live desktop, web, and mobile environments, where the screen keeps changing on its own.
- [[scaling-laws-for-llm-memory-sparsity]] - Sparse memory architectures offer a route to expanding language-model capacity while accessing only a small fraction of parameters per token.
- [[bathys-advancing-deep-search-agents]] - Deep search is a critical capability for agents tackling complex, open-ended tasks, where solving a problem requires iterative information gathering, query reformulation, and evidence-based verification rather than a single retrieval step.
- [[redundancy-is-not-independence-measuring-and-delaying-opinion-ho]] - Safety proposals such as debate, LLM juries and agent ensembles use several large language model (LLM) agents as independent checks, and LLM agent societies stand in for diverse publics.
- [[worldbridge-bridging-scattered-views-for-coherent-3d-world-gener]] - Generating coherent and explorable 3D worlds from scattered images with little or no visual overlap is a fundamental and long-standing challenge in computer vision, which existing geometry-aware methods fail to address.
- [[tima-test-time-internalization-for-agentic-memory]] - Agentic memory is critical for accumulating and reusing experience in LLM agents across long interaction horizons and related tasks.
- [[mmmem-self-improving-agents-with-task-aware-multimodal-experienc]] - AI agents accumulate conversations, images, and documents through long-term interactions with users.
- [[toolsmith-an-automatic-tool-generation-framework-for-multimodal]] - Recent multimodal search agents use reasoning, vision, and live web search across many turns to answer questions beyond parametric knowledge by orchestrating a small library of hand-crafted search and visual tools.
- [[accelerating-experimental-spintronics-research-through-context-p]] - Experimental spintronics combines solid-state physics, thin-film deposition, nanofabrication, and spin-sensitive characterization.
- [[qwen-image-hd-autoregressive-diffusion-for-high-definition-image]] - Fine-tuning a generator on a complete high-resolution canvas requires long image sequences and substantial computation, yet local regions can still exhibit unnatural repetitive stripes when training resources are limited.
- [[specengineeringbench-evaluating-coding-agents-as-autonomous-spec]] - Autonomous specification engineering requires coding agents to translate functional requirements into executable tests and use the results to discover and validate defects.
- [[real2simlab-a-unified-platform-for-real-to-simulation-transfer]] - Real-to-simulation transfer, which builds simulations from real-world observations, has long been studied in research and industry.
- [[entangle-scaling-human-video-in-context-world-action-models-acro]] - In-context learning (ICL) enables foundation models to perform unseen tasks from context without parameter updates.
- [[sage-med-scaling-medical-multimodal-intelligence]] - Establishing effective scaling laws for medical multimodal large language models (MLLMs) remains a persistent and fundamental challenge.
- [[memtab-an-efficient-memory-chunking-and-indexing-method-based-on]] - Long-term memory lets autonomous agents sustain coherent interactions across extended horizons, yet most existing methods cut the stream at a fixed token threshold and then rewrite the chunks into summaries, graphs, or trees.
- [[gamer-a-generalist-vision-language-action-foundation-model-for-l]] - We introduce Gamer, a generalist agent framework built for long-horizon tasks in complex interactive environments.
- [[thinkmorph-ssl-scaling-interleaved-multimodal-reasoning-with-pre]] - People reason with pictures as well as words.
- [[lazy-agents-answer-against-their-own-beliefs-reinforcement-learn]] - AI agents working on long tasks often commit to an answer before they have enough evidence, a behavior called laziness.
- [[videonpc-agentic-navigation-with-multimodal-memory-and-predictiv]] - Agentic long-video understanding requires an agent to locate sparse, temporally distributed evidence to answer complex questions.
- [[agent-learning-from-single-feedback-deployment-experience]] - The success of LLM agents has attracted growing interest in deploying small-size, self-hosted models to serve as user assistants for everyday work.
- [[residual-guidance-for-real-time-interactive-video-generation]] - Real-time interactive video generation allows users to change the prompt during generation to steer the evolving video.
- [[pyrua-dex-learning-programmatic-policies-for-dexterous-bimanual]] - Learning for dexterous manipulation is limited by the scarcity of high-quality demonstrations: retargeting from human video is imprecise, teleoperation gives no force feedback to the operator, and exoskeleton-based collection is hard to scale up.
- [[embo-harness-towards-understanding-frontier-model-as-policy-harn]] - Frontier multimodal models exhibit extraordinary generalization in generating robot actions from observations and instructions, enabling a new paradigm in which they serve directly as policies within closed-loop robotic harnesses.
- [[can-latent-reasoning-drive-llm-outputs-without-a-trace]] - LLMs typically solve complex tasks with chain-of-thought (CoT) reasoning, which is also the main tool for monitoring them for misaligned behavior.
- [[theory-informed-quantum-error-mitigation-for-shor-order-finding]] - Quantum noise distorts the distribution of circuit measurement outcomes, often leaving enough information to infer the algorithm's correct result.
- [[improving-and-expanding-video-editing-capabilities-without-video]] - Image editing models can follow a wide range of instructions, but video editing models still lag behind, limited in part by the difficulty of collecting paired source and edited videos.
- [[shownow-fine-grained-speculative-streaming-for-responsive-world]] - Interactive world models must generate video continuously while responding promptly to user actions.
- [[rewirable-circuits-in-transformers-with-loom-attention]] - We propose loom attention, which allows a Transformer to dynamically rewire its circuits at every token by interweaving a head's vertical attention over the outputs of earlier heads (to obtain its query, key and value) with its horizontal attention over tokens.
- [[supernav-15-structured-spatial-memory-for-agentic-navigation-sys]] - This paper addresses the challenge of scene-level memory design for efficient navigation across sessions and successive object goals.
- [[scaling-context-down-for-on-device-tabular-foundation-models]] - Tabular foundation models (TFMs) make predictions through in-context learning by conditioning on labelled examples supplied at inference time.
- [[maco-rl-scaling-agent-capabilities-with-mixed-task-reinforcement]] - Mixed-task reinforcement learning (MixRL) directly trains a unified policy across domains to continually expand agent capabilities without training separate specialists or requiring an extra distillation stage.
- [[evaluating-retrieval-augmented-large-language-models-for-causal]] - Understanding how neuromuscular impairments affect gait and functional outcomes is a key goal of cerebral palsy research.
- [[leto-utility-centric-agent-memory]] - Large language model (LLM) agents rely on external memory to retain and reuse information across interactions.
- [[playfulness-as-feedback-for-agentic-game-development]] - Coding agents can generate runnable games from natural-language descriptions.
- [[cot-proxy-cross-format-transfer-for-distilling-long-horizon-poli]] - Reasoning models become long-horizon agents through reinforcement learning or, more cheaply, through fine-tuning on a stronger teacher's trajectories, which contain the teacher's chain-of-thought as well as its actions.
- [[dylomo-dit-dynamic-looped-mixture-of-experts-diffusion-transform]] - Diffusion Transformers (DiTs) scale model capacity by increasing both parameter count and computation.
- [[longbusbench-benchmarking-llm-agents-for-long-horizon-bus-contro]] - Large language model (LLM) agents are increasingly capable of multi-step decision-making, yet their ability to sustain long-horizon control in real-world dynamic systems has received limited study.
- [[evomemstate-evolving-memory-state-for-personal-agents]] - Long-term memory enables large language model (LLM) agents to provide continuous personalized assistance by retaining user information across interactions.
- [[acap-asynchronous-coding-agents-for-efficient-robot-control]] - Coding agents can construct and revise robot behavior during execution, but using one agent for the whole robot can delay otherwise independent work.
- [[tq-hqnet-a-trainability-aware-and-qubit-efficient-hybrid-quantum]] - Hybrid quantum neural networks are a promising direction for noisy intermediate-scale quantum computing, but their practical effectiveness is often limited by poor trainability, rigid circuit design, and weak robustness across heterogeneous real-world tasks.
- [[endogenous-and-exogenous-memory-for-world-action-models]] - World action models (WAMs) are effective at short-horizon manipulation skills, but extending them to long-horizon tasks requires remembering earlier information that is no longer visible.
- [[3agamefactory-motion-agentic-rigging-and-reliable-complex-motion]] - Animating arbitrary 3D assets from instructions requires both structural inference and motion control, yet existing motion benchmarks mostly cover conventional human or animal skeletons with simple instructions.
- [[mirix-20-multi-agent-memory-system]] - Long-term memory lets LLM agents personalize, stay consistent, and reuse what worked before.
- [[egousebench-benchmarking-computer-use-agents-under-evolving-firs]] - AI wearables, such as smart glasses, extend the context available to agents beyond digital environments to users' physical surroundings.
- [[memonce-a-scalable-memory-architecture-for-large-language-models]] - Deploying large language models (LLMs) in long-horizon and continual interactions requires maintaining reusable memory states for future inference, posing challenges for existing architectures.
- [[dont-just-trust-your-memory-evidence-linked-memory-reduces-memor]] - External memory enables LLM agents to improve from experience by distilling trajectories of past tasks into concise lessons for new tasks.
- [[longwm-bench-benchmarking-persistent-and-navigable-worlds-over-l]] - Short-term visual quality and action following offer limited evidence of whether an interactive world model remains reliable during extended use.
- [[videocos-when-do-executable-world-states-help-video-reasoning-an]] - Video reasoning and generation often depend on the underlying world state, e.
- [[proxygenbench-benchmarking-proxy-guided-video-generation]] - Recent video generators produce realistic videos, yet controlling how scenes unfold remains challenging.
- [[latentrl-qas-transfer-via-latent-reinforcement-learning-for-quan]] - Reinforcement learning (RL) emerges as a prominent approach to quantum architecture search (QAS), the automated design of quantum circuits.
- [[iclworld-benchmarking-in-context-learning-of-agents-from-digital]] - In-context learning (ICL) lets agents acquire new rules from context and adapt to user-specific requirements at inference time.
- [[letting-models-manage-their-own-context-where-we-stand]] - Agent harnesses today manage context on the model's behalf: when the window fills, the harness triggers a compaction that summarizes the history.
- [[lightdecision-1-an-open-vocabulary-probabilistic-multimodal-deci]] - A visual agent acts on what it sees, and needs to observe at each step to make fast and scene-grounded decisions.
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]] - On-policy distillation (OPD) trains a student by asking a teacher to score the student's own generated response.
- [[practical-insights-into-controlling-exponential-concentration-in]] - Quantum Machine Learning (QML) models are often limited by exponential concentration, where quantum observables become insensitive to input variations as system size increases.
- [[vibevideoagent-closing-the-perceptual-loop-for-code-driven-video]] - Code-driven video generation asks a coding agent to write and run rendering programs.
- [[stateweaver-multi-agent-coordination-of-story-state-transitions]] - Modern video foundation models generate high-quality short clips, but preserving long-video consistency and correctly depicting event-driven state changes remain challenging.
- [[eponax-recipes-for-training-and-deploying-world-action-models-in]] - World-action models promise to turn predictive scene representations directly into driving decisions.
- [[mixture-of-loops-transformer]] - Looped Transformers boost expressivity by reusing shared layers across loops, yet at the cost of efficiency.
- [[a-hybrid-deep-learning-and-variational-quantum-circuit-approach]] - We investigate the feasibility and computational cost of a hybrid quantum-classical pipeline combining a convolutional neural network (CNN) with a variational quantum circuit (VQC) for binary classification of description (DESC) and human (HUM) questions in the TREC dataset.
- [[self-evolving-evaluation-environments-for-computer-use-agents]] - Computer-use agents (CUAs) are rapidly improving, yet their evaluation remains largely static.
- [[super-multiplicativity-of-the-noncommutative-minimum-and-applica]] - The hockey-stick divergence is a fundamental distinguishability measure in quantum information theory.
- [[quasar-toward-an-llm-assisted-framework-for-screening-prototypin]] - Identifying scientific computations that could benefit from quantum algorithms requires both domain knowledge and fluency in quantum algorithm design, expertise that rarely resides in one person.
- [[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]] - Video generation models are increasingly evaluated as visual reasoners: given a first frame and a natural-language prompt, can the model produce the video in which the specified task is carried out?
- [[recall-or-recheck-evaluating-memory-augmented-agents-in-evolving]] - Long-term memory enables agents to retain past experience, yet existing evaluations largely treat accumulated memory as a self-contained source of truth.
- [[motion-mamba-20-autoregressive-diffusion-mamba-for-long-horizon]] - Long-horizon, real-time controllable motion generation is essential for interactive animation and humanoid robotics, where an agent must respond to changing instructions and spatial goals while moving.
- [[memorenderer-code-driven-generative-world-rendering-with-geometr]] - Code-driven world models use coding agents and engines to control world evolution, while video models synthesize appearance.
- [[qpat-a-universal-quantum-machine-learning-framework-for-quantum]] - Deep learning models often struggle with sharp local optima and overfitting in limited-data regimes, and exhibit limited capacity for capturing high-order, complex probability distributions.
- [[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]] - Real-time autoregressive video generators stream minutes of video and accept new prompts on the fly, but struggle to keep people, objects, and places consistent over a long interactive story.
- [[generative-ising-models-on-a-quantum-annealer]] - We distill a configuration-dependent generative energy into an Ising model with fixed pairwise couplings for a quantum annealer.
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]] - Computer-using agents are increasingly expected to complete realistic user goals rather than isolated GUI actions.
- [[autonomous-quantum-machine-learning-via-riemannian-gradient-base]] - Quantum machine learning models typically rely on repeated quantum measurements and classical optimization during training, making the quantum-to-classical information-extraction process a fundamental bottleneck for scalability.
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]] - Linear attention offers an efficient solution for long-sequence modeling via linear complexity and fixed-size recurrent states.
- [[quantum-community-detection-for-data-analysis]] - Community detection offers an alternative to conventional methods for data analysis tasks such as feature selection and clustering, and detecting communities with quantum algorithms is a promising avenue for quantum speedup.
- [[a-realistic-end-to-end-runtime-crossover-estimation-for-quantum]] - Machine Learning (ML) is one promising application domain for Quantum Computing (QC) speedups, but asymptotic complexity considerations often mask the actual engineering costs of actual end-to-end workflows.
- [[non-unitary-and-nonlinear-quantum-generative-large-model-design]] - Transformer-based large models require huge computational and storage costs.
- [[a-quantum-duality-for-grokking-transformers]] - The paper introduces a quantum‑mechanical duality for Transformers and an Equal‑Time‑Ordered Correlator (ETOC) that can predict and locate the Grokking transition during training.
- [[artificial-intelligence-and-inclusion]] - The article reviews how AI can both help and hinder the inclusion of marginalized groups, analyzing effects at technological, welfare, individual, and societal levels and offering ethical implementation recommendations.
- [[attention-is-all-you-need]] - Introduces the Transformer, a sequence model built only from attention, dropping recurrence and convolution entirely.
- [[longllmlingua]] - Question-aware prompt compression that keeps the tokens relevant to the question and reorders documents so key evidence is not lost in the middle.
- [[lost-in-the-middle]] - Language models use information best when it sits at the start or end of the context and worst when it is in the middle.
- [[memgpt]] - Treats the context window like RAM and external storage like disk, letting an LLM page memories in and out to work beyond its window.
- [[retrieval-augmented-generation]] - Combines a parametric seq2seq generator with a non-parametric dense index of Wikipedia so the model can look facts up instead of memorising them.
- [[self-rag]] - Trains a model to decide when to retrieve and to critique its own output with reflection tokens, improving factuality and citation accuracy.


## Carry over
- Nothing left unread from earlier weeks.

## Questions you kept asking
- long (14x) - worth a focused read
- middle (14x) - worth a focused read
- memgpt (13x) - worth a focused read
- lost (11x) - worth a focused read
- paper (11x) - worth a focused read
