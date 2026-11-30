---
concept: "Long context"
aliases: ["long context","long-context","context window","context length"]
summary: "Beyond context length, a new benchmark (LURCH) demonstrates that evidence scope, dispersion, and reasoning depth better explain difficulty than length alone, w…"
sources: ["[[longllmlingua]]","[[lost-in-the-middle]]","[[memgpt]]","[[measuring-and-charging-for-retained-context-in-long-context-llm]]","[[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]]","[[muq-lc-long-context-music-representation-adaptation-for-guzheng]]","[[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]]","[[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]","[[eponax-recipes-for-training-and-deploying-world-action-models-in]]","[[stateweaver-multi-agent-coordination-of-story-state-transitions]]","[[vibevideoagent-closing-the-perceptual-loop-for-code-driven-video]]","[[letting-models-manage-their-own-context-where-we-stand]]","[[iclworld-benchmarking-in-context-learning-of-agents-from-digital]]","[[memonce-a-scalable-memory-architecture-for-large-language-models]]","[[egousebench-benchmarking-computer-use-agents-under-evolving-firs]]","[[residual-guidance-for-real-time-interactive-video-generation]]","[[lazy-agents-answer-against-their-own-beliefs-reinforcement-learn]]","[[entangle-scaling-human-video-in-context-world-action-models-acro]]","[[real2simlab-a-unified-platform-for-real-to-simulation-transfer]]","[[qwen-image-hd-autoregressive-diffusion-for-high-definition-image]]","[[tima-test-time-internalization-for-agentic-memory]]","[[worldbridge-bridging-scattered-views-for-coherent-3d-world-gener]]","[[bathys-advancing-deep-search-agents]]","[[rethinking-retrieval-in-the-long-context-era-training-free-seman]]","[[dont-sleep-keep-watch-proactive-perception-for-computer-use-agen]]","[[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]]","[[autopersona-continuous-personalization-injection-for-long-horizo]]","[[videonexus-video-perception-beyond-the-reasoning-context]]","[[revisiting-llms-as-context-engineers]]","[[demystifying-the-autoresearch-harness-how-context-and-skills-sha]]","[[coding4games-can-modern-coding-agents-play-modern-video-games]]","[[collect-for-coverage-replay-with-evidence-adaptive-and-efficient]]","[[longbanana-an-expert-verified-benchmark-for-long-context-multi-r]]","[[seek-self-evolution-through-execution-knowledge-for-agentic-robo]]","[[phase-aware-monte-carlo-tree-search-with-llm-guided-proposal-for]]","[[beyond-top-k-retrieval-evidence-placement-for-long-context-retri]]","[[beyond-context-length-characterising-the-difficulty-of-long-cont]]","[[closed-form-weight-edits-for-long-context]]","[[auditing-and-adapting-knnguard-for-long-context-prompts]]"]
updated: "2026-11-30"
contradictions: 0
---
# Long context

## Synthesis
Beyond context length, a new benchmark (LURCH) demonstrates that evidence scope, dispersion, and reasoning depth better explain difficulty than length alone, with each factor strongly negatively correlated with accuracy and jointly predicting performance drops on long contexts [[beyond-context-length-characterising-the-difficulty-of-long-cont]]. Closed-form weight edits of 453 M parameters in a 30 B-parameter model enable handling up to 1 M tokens without gradient updates, matching a sibling trained on 262 k tokens [[closed-form-weight-edits-for-long-context]]. For content-moderation tasks, kNNGuard’s performance on long prompts is restored by training-free fixes: dual-bank routing raises long-context LE AUROC to 0.828 (+0.274) and fused kNNGuard FE improves AUROC to 0.886 (+0.164) with no latency cost [[auditing-and-adapting-knnguard-for-long-context-prompts]].

## Sources
- [[longllmlingua]] — Improves NaturalQuestions accuracy by up to 21.4% with about 4x fewer tokens on GPT-3.5-Turbo.
- [[lost-in-the-middle]] — Accuracy follows a U-shaped curve over the position of the relevant document in multi-document QA.
- [[memgpt]] — Virtual context management lets a fixed-window model analyse documents far larger than its context.
- [[measuring-and-charging-for-retained-context-in-long-context-llm]] — Cache hits cut repeated‑prefix compute cost by >100× at 65,536 tokens
- [[short-versus-short-the-long-horizon-baselines-in-you-dont-need-l]] — Median per‑task history lengths of 7.2K–32K tokens vs. ~256K token “long context” reference
- [[muq-lc-long-context-music-representation-adaptation-for-guzheng]] — Increasing context from 3 s to 18 s boosts frame macro-F1 from 82.89% to 88.11%
- [[stable-gated-deltanet-2-understanding-and-mitigating-recurrent-s]] — Gated DeltaNet-2 (GDN-2) introduces independent channel-wise control over erasure and writing, enhancing state-update expressiveness and in…
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]] — OS-Omni is released in versioned waves of 300 tasks each; this paper focuses on the first release, v1, which contains 48 tasks per platform…
- [[eponax-recipes-for-training-and-deploying-world-action-models-in]] — Trained on approximately 35K hours of real-world driving data, EponaX achieves 91.
- [[stateweaver-multi-agent-coordination-of-story-state-transitions]] — Across multiple benchmarks, StateWeaver outperforms existing methods and produces long videos with sustained cross-shot consistency under p…
- [[vibevideoagent-closing-the-perceptual-loop-for-code-driven-video]] — On all 239 VibeVideoBench tasks, with matched agent runtimes and a fixed perception model, VibeVideoAgent improves holistic audiovisual qua…
- [[letting-models-manage-their-own-context-where-we-stand]] — We gave models control over their own context in \nooa, NVIDIA's open source agent harness, and compared the two strategies on document res…
- [[iclworld-benchmarking-in-context-learning-of-agents-from-digital]] — We build 30 environments, record 630 demonstration videos (10+ hours), and design 160 tasks with customized, often counter-intuitive rules…
- [[memonce-a-scalable-memory-architecture-for-large-language-models]] — Coupling these two designs enables efficient on-the-fly memory loading and KV cache decoding, drastically reducing the GPU memory footprint…
- [[egousebench-benchmarking-computer-use-agents-under-evolving-firs]] — Based on over 74 hours of real-world first-person recordings, we construct 693 tasks across the three interaction settings.
- [[residual-guidance-for-real-time-interactive-video-generation]] — Across settings ranging from a single switch to long multi-switch generation, RG substantially improves prompt switching capability on exis…
- [[lazy-agents-answer-against-their-own-beliefs-reinforcement-learn]] — RLVB improves the base model in all nine settings, by 17.
- [[entangle-scaling-human-video-in-context-world-action-models-acro]] — Without task-specific fine-tuning, Entangle improves steadily as aligned training data scales, reaching an average score of 83.
- [[real2simlab-a-unified-platform-for-real-to-simulation-transfer]] — To this end, we present Real2SimLab, a unified platform for real-to-simulation transfer.
- [[qwen-image-hd-autoregressive-diffusion-for-high-definition-image]] — We introduce Qwen-Image-HD, which adapts Qwen-Image 2.
- [[tima-test-time-internalization-for-agentic-memory]] — Extensive experiments across eight benchmarks show that TIMA consistently outperforms strong baselines, surpassing A-Mem by up to 50.
- [[worldbridge-bridging-scattered-views-for-coherent-3d-world-gener]] — Generating coherent and explorable 3D worlds from scattered images with little or no visual overlap is a fundamental and long-standing chal…
- [[bathys-advancing-deep-search-agents]] — To address these requirements, we present Bathys 9B and 27B deep search agents built around a training framework that spans verifiable ques…
- [[rethinking-retrieval-in-the-long-context-era-training-free-seman]] — Improves average QA‑F1 by 1.72 points versus full‑context prompting
- [[dont-sleep-keep-watch-proactive-perception-for-computer-use-agen]] — NightWatch couples the VLM agent with NightWatch-0.
- [[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]] — After a supervised cross-page warm-up and multi-page fine-tuning with DocSEAM frozen, our 9B-parameter model achieves state-of-the-art resu…
- [[autopersona-continuous-personalization-injection-for-long-horizo]] — Experiments on VitaBench 2.
- [[videonexus-video-perception-beyond-the-reasoning-context]] — Using Gemini 3.
- [[revisiting-llms-as-context-engineers]] — We compared different LCE methods with different LLM families in 8B size, showing that there is no single winner for all tasks, even compar…
- [[demystifying-the-autoresearch-harness-how-context-and-skills-sha]] — Across MLE-Bench and KernelBench with gpt-oss-120b, gpt-6-luna, and gpt-6-sol, we isolate the effects of individual harness design choices…
- [[coding4games-can-modern-coding-agents-play-modern-video-games]] — We thus introduce Coding4Games, a benchmark for evaluating whether coding agents can develop standalone programs that play modern games thr…
- [[collect-for-coverage-replay-with-evidence-adaptive-and-efficient]] — Across long-horizon tasks Software Engineering and Deep Research, CARE-OPD outperforms online OPD and prior prefix replay baselines.
- [[longbanana-an-expert-verified-benchmark-for-long-context-multi-r]] — LongBanana contains 90 carefully designed tasks organized by a 3-by-3 taxonomy; each task includes about 32 reference images, 20 constraint…
- [[seek-self-evolution-through-execution-knowledge-for-agentic-robo]] — We therefore propose SEEK, an agentic framework that retains both, enabling robots to improve across attempts while keeping the underlying…
- [[phase-aware-monte-carlo-tree-search-with-llm-guided-proposal-for]] — A surrogate screening policy predicts which candidates are worth executing, and an archive-aware tree policy allocates the evaluation budge…
- [[beyond-top-k-retrieval-evidence-placement-for-long-context-retri]] — RelPos1 improves overall score by 0.110–0.245 over GPT selection
- [[beyond-context-length-characterising-the-difficulty-of-long-cont]] — Evidence scope, dispersion, and depth each have a strong negative correlation with model accuracy at fixed context length
- [[closed-form-weight-edits-for-long-context]] — 65,536‑token model upgraded to 1,000,000‑token context
- [[auditing-and-adapting-knnguard-for-long-context-prompts]] — Standard kNNGuard LE AUROC drops from 0.742 to 0.554 on >1000‑token inputs

## Tensions
- None noted yet.

## Related concepts
- [[prompt-compression]]
- [[rag]]
- [[evaluation]]
- [[agents]]
- [[memory]]
- [[topic-modeling]]
- [[transformers]]
- [[streaming-models]]
- [[reinforcement-learning]]
- [[scattered-images]]
- [[vision-encoder]]
- [[speech-and-audio]]
