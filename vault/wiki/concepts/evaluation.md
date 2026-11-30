---
concept: "Evaluation and benchmarks"
aliases: ["evaluation","benchmark","benchmarks"]
summary: "UniCoRn assesses reranking and compression over a fixed retrieval pool spanning 17 datasets, 10 domains, and 5 languages, comparing 11 compression methods and…"
sources: ["[[lost-in-the-middle]]","[[ree-a-scientific-research-entrance-exam-for-ai-agents]]","[[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]]","[[self-evolving-evaluation-environments-for-computer-use-agents]]","[[sage-med-scaling-medical-multimodal-intelligence]]","[[drbench-pro-a-knowledge-centric-benchmark-for-professional-deep]]","[[mediastormbench-cameralog-can-multimodal-models-identify-a-camer]]","[[vibeprevisbench-evaluating-agentic-coding-for-4d-scene-generatio]]","[[longbanana-an-expert-verified-benchmark-for-long-context-multi-r]]","[[ascendgym-a-cost-aware-kernel-optimization-benchmark-for-real-wo]]","[[unicorn-a-benchmark-for-unified-compression-and-reranking]]","[[beyond-context-length-characterising-the-difficulty-of-long-cont]]","[[puns-lost-in-translation-a-location-based-measure-and-benchmark]]"]
updated: "2026-11-30"
contradictions: 0
---
# Evaluation and benchmarks

## Synthesis
UniCoRn assesses reranking and compression over a fixed retrieval pool spanning 17 datasets, 10 domains, and 5 languages, comparing 11 compression methods and both hard and soft compression regimes [[unicorn-a-benchmark-for-unified-compression-and-reranking]]. Beyond Context Length introduces evidence scope, dispersion, and reasoning depth as key factors that better predict long-context reasoning difficulty than context length alone, showing strong negative correlations with accuracy and sharp performance drops on high-dispersion questions [[beyond-context-length-characterising-the-difficulty-of-long-cont]]. Puns Lost in Translation presents a new English-French pun dataset and a location-based metric that aligns more closely with human judgments than BLEU or LLM judges, effectively distinguishing literal translations from successful pun translations [[puns-lost-in-translation-a-location-based-measure-and-benchmark]].

## Sources
- [[lost-in-the-middle]] — Accuracy follows a U-shaped curve over the position of the relevant document in multi-document QA.
- [[ree-a-scientific-research-entrance-exam-for-ai-agents]] — Autonomous research agents are emerging as a promising approach to scientific problem-solving across disciplines, owing to their growing ab…
- [[os-omni-benchmarking-generalist-computer-using-agents-on-long-ho]] — OS-Omni is released in versioned waves of 300 tasks each; this paper focuses on the first release, v1, which contains 48 tasks per platform…
- [[self-evolving-evaluation-environments-for-computer-use-agents]] — Computer-use agents (CUAs) are rapidly improving, yet their evaluation remains largely static.
- [[sage-med-scaling-medical-multimodal-intelligence]] — Our systematic evaluation shows that existing medical MLLMs tend to underperform frontier general-purpose MLLMs across a range of medical t…
- [[drbench-pro-a-knowledge-centric-benchmark-for-professional-deep]] — The benchmark includes 144 cases across 24 domains and 44,102 rubrics.
- [[mediastormbench-cameralog-can-multimodal-models-identify-a-camer]] — Across 11 models, real-footage accuracy barely exceeds always guessing the most frequent curve; when the correct option is removed, models…
- [[vibeprevisbench-evaluating-agentic-coding-for-4d-scene-generatio]] — Coding agents can build such videos by reconstructing a 4D scene in Blender, yet no benchmark checks both these videos and the long, multi-…
- [[longbanana-an-expert-verified-benchmark-for-long-context-multi-r]] — LongBanana contains 90 carefully designed tasks organized by a 3-by-3 taxonomy; each task includes about 32 reference images, 20 constraint…
- [[ascendgym-a-cost-aware-kernel-optimization-benchmark-for-real-wo]] — To address this requirement, we introduce AscendGYM, a benchmark whose initial suite comprises 48 kernels across three difficulty levels.
- [[unicorn-a-benchmark-for-unified-compression-and-reranking]] — The second-tier, integration testing, evaluates reranking and compression over a fixed retrieval pool spanning 17 datasets, 10 domains, and…
- [[beyond-context-length-characterising-the-difficulty-of-long-cont]] — Evidence scope, dispersion, and depth each have a strong negative correlation with model accuracy at fixed context length
- [[puns-lost-in-translation-a-location-based-measure-and-benchmark]] — The location‑based measure correlates strongly with human scores (e.g., Pearson >0.8)

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
- [[long-context]]
- [[agents]]
- [[prompt-compression]]
