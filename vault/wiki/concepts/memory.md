---
concept: "Memory"
aliases: ["memory","external memory","long-term memory"]
summary: "Memory organization is critical for both general and domain-specific large-model applications."
sources: ["[[memgpt]]","[[state-space-attention-learning-context-dependent-memory-retentio]]","[[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]]","[[memorenderer-code-driven-generative-world-rendering-with-geometr]]","[[motion-mamba-20-autoregressive-diffusion-mamba-for-long-horizon]]","[[recall-or-recheck-evaluating-memory-augmented-agents-in-evolving]]","[[mixture-of-loops-transformer]]","[[longwm-bench-benchmarking-persistent-and-navigable-worlds-over-l]]","[[dont-just-trust-your-memory-evidence-linked-memory-reduces-memor]]","[[memonce-a-scalable-memory-architecture-for-large-language-models]]","[[mirix-20-multi-agent-memory-system]]","[[endogenous-and-exogenous-memory-for-world-action-models]]","[[evomemstate-evolving-memory-state-for-personal-agents]]","[[leto-utility-centric-agent-memory]]","[[scaling-context-down-for-on-device-tabular-foundation-models]]","[[supernav-15-structured-spatial-memory-for-agentic-navigation-sys]]","[[rewirable-circuits-in-transformers-with-loom-attention]]","[[videonpc-agentic-navigation-with-multimodal-memory-and-predictiv]]","[[gamer-a-generalist-vision-language-action-foundation-model-for-l]]","[[memtab-an-efficient-memory-chunking-and-indexing-method-based-on]]","[[mmmem-self-improving-agents-with-task-aware-multimodal-experienc]]","[[tima-test-time-internalization-for-agentic-memory]]","[[scaling-laws-for-llm-memory-sparsity]]","[[telechat-to-xing4-advancing-frontier-agentic-models-on-domestic]]","[[fast-weights-recurrent-transformer]]","[[chiparc-auditable-multi-agent-rtl-generation-repair-and-optimiza]]","[[multi-scale-selective-state-space-memory-for-temporal-knowledge]]","[[clover-35b-a3b-preview-technical-report]]","[[prep-predictive-polymorphic-memory-for-long-form-egocentric-vide]]","[[what-is-redundant-at-high-resolution-efficient-attention-and-fee]]","[[noise-threshold-for-learning-with-quantum-memory]]","[[memrsi-learning-self-improving-memory-agents-via-recursive-polic]]","[[recon-toward-balanced-learning-under-inter-context-and-context-m]]","[[shared-kv-heads-sliding-windows-and-vocabulary-size-measured-mem]]","[[rodel-role-decoupled-learning-for-context-distillation]]","[[embodied-harness-towards-recursive-self-improvement-for-robotic]]","[[pocketrl-training-a-7b-language-model-with-reinforcement-learnin]]","[[a-proactive-longitudinal-clinical-agent-for-icu-monitoring]]","[[the-role-of-recurrent-memory-in-event-based-vision]]"]
updated: "2026-11-30"
contradictions: 0
---
# Memory

## Synthesis
Memory organization is critical for both general and domain-specific large-model applications. Vision-language agents for robotic manipulation rely on compression techniques that still struggle with limited memory structure and unclear failure attribution [[embodied-harness-towards-recursive-self-improvement-for-robotic]]. In clinical settings, a multi-agent LLM system with chronological memory (ICUGuardian) improves alert quality, raising intervention recall from 54.1 % to 78.7 % and reducing false alerts by 43.9 % while maintaining high answer usability [[a-proactive-longitudinal-clinical-agent-for-icu-monitoring]]. Recent work on event-based vision demonstrates that extending the backpropagation horizon 60× and decoupling temporal modules yields state-of-the-art detection, underscoring the power of recurrent memory for long-term temporal reasoning [[the-role-of-recurrent-memory-in-event-based-vision]]. These findings collectively highlight the need for efficient, organized memory to unlock robust performance across diverse large-model tasks.

## Sources
- [[memgpt]] — Virtual context management lets a fixed-window model analyse documents far larger than its context.
- [[state-space-attention-learning-context-dependent-memory-retentio]] — On our retrieval and reasoning benchmarks, SSA matches or comes within a few points of full attention on most tasks, far outperforms a Tran…
- [[agentic-longlive-asynchronous-agentic-memory-for-long-video-gene]] — On LongStory-Online, a new benchmark of 25 stories (857 shots) revealed one shot at a time, Agentic LongLive improves persistent-state accu…
- [[memorenderer-code-driven-generative-world-rendering-with-geometr]] — Code-driven retrieval uses these correspondences to select historical patches as memory context, achieving better appearance consistency th…
- [[motion-mamba-20-autoregressive-diffusion-mamba-for-long-horizon]] — We present Motion Mamba 2.
- [[recall-or-recheck-evaluating-memory-augmented-agents-in-evolving]] — We introduce $R^2$-MobileMemory, an executable benchmark of 513 tasks across ten year-long bilingual mobile worlds that separates persisten…
- [[mixture-of-loops-transformer]] — In 400B-token pretraining, U-MoLT outperforms OLMo3 across 700M/1.
- [[longwm-bench-benchmarking-persistent-and-navigable-worlds-over-l]] — We introduce LongWM-Bench, a benchmark of 300 tasks with target rollout durations of 60-180 seconds.
- [[dont-just-trust-your-memory-evidence-linked-memory-reduces-memor]] — External memory enables LLM agents to improve from experience by distilling trajectories of past tasks into concise lessons for new tasks.
- [[memonce-a-scalable-memory-architecture-for-large-language-models]] — Coupling these two designs enables efficient on-the-fly memory loading and KV cache decoding, drastically reducing the GPU memory footprint…
- [[mirix-20-multi-agent-memory-system]] — We present MIRIX-2.
- [[endogenous-and-exogenous-memory-for-world-action-models]] — Experiments show that EM-WAM achieves state-of-the-art performance on both RMBench (81.
- [[evomemstate-evolving-memory-state-for-personal-agents]] — Extensive experiments on long-term dialogue and memory-use benchmarks demonstrate consistent improvements over existing memory systems in r…
- [[leto-utility-centric-agent-memory]] — However, the value of memory lies in whether it improves the agent's response.
- [[scaling-context-down-for-on-device-tabular-foundation-models]] — We evaluate three pretrained TFMs (TabPFN v2.
- [[supernav-15-structured-spatial-memory-for-agentic-navigation-sys]] — To address these limitations, we propose SuperNav-1.
- [[rewirable-circuits-in-transformers-with-loom-attention]] — Across model sizes and training token budgets in language modeling and downstream tasks, LoomFormer matches Transformers trained with over…
- [[videonpc-agentic-navigation-with-multimodal-memory-and-predictiv]] — Experiments on EgoSchema, LVBench, VideoMME, and LongVideoBench demonstrate that VideoNPC achieves relative improvements of 5.
- [[gamer-a-generalist-vision-language-action-foundation-model-for-l]] — A shared training and deployment pipeline supports interaction with both conventional 2D graphical interfaces and complex 3D simulated worl…
- [[memtab-an-efficient-memory-chunking-and-indexing-method-based-on]] — Then, we formulate its construction as a combinatorial optimization problem, and propose MemTab, a 154M dual-pointer network that chunks a…
- [[mmmem-self-improving-agents-with-task-aware-multimodal-experienc]] — Across three memory benchmarks and two vision-language readers, MMMem outperforms eight baselines.
- [[tima-test-time-internalization-for-agentic-memory]] — Extensive experiments across eight benchmarks show that TIMA consistently outperforms strong baselines, surpassing A-Mem by up to 50.
- [[scaling-laws-for-llm-memory-sparsity]] — We introduce scaling laws for Product Key Memory (PKM) that capture how active parameters, memory capacity, and training tokens jointly det…
- [[telechat-to-xing4-advancing-frontier-agentic-models-on-domestic]] — We present Xing 4, a series of large language models that extends the TeleChat lineage through coordinated advances in model architecture a…
- [[fast-weights-recurrent-transformer]] — On FineWeb, learned refinement reduces validation loss significantly relative to FIFO-based recurrent Transformers at tested memory sizes u…
- [[chiparc-auditable-multi-agent-rtl-generation-repair-and-optimiza]] — We present ChipArc, an auditable multi-agent framework in which models propose RTL and diagnose failures while a deterministic controller v…
- [[multi-scale-selective-state-space-memory-for-temporal-knowledge]] — We propose MS3M (Multi-Scale Selective State-Space Memory), which reframes TKG extrapolation as multi-resolution selective memory consolida…
- [[clover-35b-a3b-preview-technical-report]] — We introduce Clover-35B-A3B-Preview (Clover), a mixture-of-experts diffusion language model with 35 billion total parameters and 3 billion…
- [[prep-predictive-polymorphic-memory-for-long-form-egocentric-vide]] — None holistically outperforms a general-purpose vision-language model (VLM), and most cannot process streaming video or require hundreds of…
- [[what-is-redundant-at-high-resolution-efficient-attention-and-fee]] — Combining these designs, HiGLR achieves state-of-the-art performance while delivering up to a 4.
- [[noise-threshold-for-learning-with-quantum-memory]] — Here we show that, for Pauli memory noise with eigenvalues $λ_X,λ_Y,λ_Z$, the advantage is governed by $λ_X^2+λ_Y^2+λ_Z^2$.
- [[memrsi-learning-self-improving-memory-agents-via-recursive-polic]] — As the policy improves, its remaining failure modes and learning needs change, while a fixed harness continues to organize interaction, fee…
- [[recon-toward-balanced-learning-under-inter-context-and-context-m]] — Reinforcement Learning with Verifiable Rewards (RLVR) has emerged as a standard approach to address such conflicts.
- [[shared-kv-heads-sliding-windows-and-vocabulary-size-measured-mem]] — Three widely used 7B-class language models, original LLaMA 7B, Mistral 7B v0.
- [[rodel-role-decoupled-learning-for-context-distillation]] — With Qwen3.
- [[embodied-harness-towards-recursive-self-improvement-for-robotic]] — We propose Embodied-Harness, a dual-agent framework that improves manipulation by refining the execution harness without updating model par…
- [[pocketrl-training-a-7b-language-model-with-reinforcement-learnin]] — Memory use reduced by 84% for 7B model
- [[a-proactive-longitudinal-clinical-agent-for-icu-monitoring]] — Intervention recall rose from 54.1% to 78.7%
- [[the-role-of-recurrent-memory-in-event-based-vision]] — 60× longer gradient horizon than prior work

## Tensions
- None noted yet.

## Related concepts
- [[long-context]]
- [[agents]]
- [[transformers]]
- [[longwm-bench]]
- [[reinforcement-learning]]
- [[rag]]
