---
concept: "Reasoning"
aliases: ["Reasoning"]
summary: "Unified multimodal models (UMMs) excel across tasks but still underutilize language-based chain-of-thought for image generation; the LARC method consistently b…"
sources: ["[[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]]","[[videocos-when-do-executable-world-states-help-video-reasoning-an]]","[[acap-asynchronous-coding-agents-for-efficient-robot-control]]","[[can-latent-reasoning-drive-llm-outputs-without-a-trace]]","[[thinkmorph-ssl-scaling-interleaved-multimodal-reasoning-with-pre]]","[[toolsmith-an-automatic-tool-generation-framework-for-multimodal]]","[[rtaq-reasoning-termination-aware-quantization-for-mixture-of-exp]]","[[partagent-agentic-3d-part-segmentation-via-expert-integration-an]]","[[roboevo2-recursive-robot-self-improvement-via-harness-policy-co]]","[[relay-readout-driven-early-stopping-and-visual-relay-for-multimo]]","[[latent-reasoning-in-continuous-space-for-unified-multimodal-mode]]","[[rectifying-latent-dynamics-inside-looped-transformers]]","[[compass-bridging-agentic-reasoning-and-dexterous-policies-via-co]]","[[learning-video-foresight-reasoning-from-unlabeled-videos-via-on]]","[[envisioning-agentic-robotics-a-new-era-of-robotic-systems]]"]
updated: "2026-11-30"
contradictions: 0
---
# Reasoning

## Synthesis
Unified multimodal models (UMMs) excel across tasks but still underutilize language-based chain-of-thought for image generation; the LARC method consistently boosts generation quality, prompt compliance, and compositional fidelity, achieving state-of-the-art GenEval scores and clear test-time scaling [[latent-reasoning-in-continuous-space-for-unified-multimodal-mode]]. Looped transformers iteratively refine hidden-space token representations, offering a promising latent-reasoning pathway [[rectifying-latent-dynamics-inside-looped-transformers]]. Everyday manipulation demands both reasoning and dexterity [[compass-bridging-agentic-reasoning-and-dexterous-policies-via-co]], while video foresight reasoning requires vision-language models to anticipate future events from observed footage [[learning-video-foresight-reasoning-from-unlabeled-videos-via-on]]. The emergence of agentic robotics, exemplified by GPT-6 Astra, introduces Embodied System 2-a foundation model coupled with an embodied harness-as the core decision-making engine, extending digital principles to reliable physical autonomy [[envisioning-agentic-robotics-a-new-era-of-robotic-systems]] .

## Sources
- [[solve-vision-with-code-coding-agents-are-stronger-visual-reasone]] — , 2026), a 500-instance suite spanning five cognitive categories with symbolic ground truth, the agent receives the same first frame and pr…
- [[videocos-when-do-executable-world-states-help-video-reasoning-an]] — We investigate whether and when representing this state as an executable program improves video reasoning, generation, and embodied plannin…
- [[acap-asynchronous-coding-agents-for-efficient-robot-control]] — Across 72 real-world rollouts covering 25 task/platform settings, ACAP reduces task-balanced time cost by 28.
- [[can-latent-reasoning-drive-llm-outputs-without-a-trace]] — First, we show that a simple auxiliary loss allows models to solve a multi-step task latently at least 5x deeper than previously reported.
- [[thinkmorph-ssl-scaling-interleaved-multimodal-reasoning-with-pre]] — At the same instruction-tuning budget, models trained with pretext reasoning outperform those trained with instruction tuning alone.
- [[toolsmith-an-automatic-tool-generation-framework-for-multimodal]] — ToolSmith consistently improves over the base library across deployed agents of varying scales, with larger backbones reaping greater gains…
- [[rtaq-reasoning-termination-aware-quantization-for-mixture-of-exp]] — When a near-2-bit reasoning model emits the end-of-thinking token (\texttt{</think>}), it almost always completes its answer, and for most…
- [[partagent-agentic-3d-part-segmentation-via-expert-integration-an]] — Segmenting a 3D object into semantically meaningful parts requires joint reasoning about geometric structure and semantic context.
- [[roboevo2-recursive-robot-self-improvement-via-harness-policy-co]] — Inspired by human learning through reasoning and practice, we propose RoboEvo^2, a framework for recursive harness-policy co-evolution.
- [[relay-readout-driven-early-stopping-and-visual-relay-for-multimo]] — Across MMStar, MathVista, and WeMath on Qwen3-VL-8B and 4B, RELAY improves accuracy by 3.
- [[latent-reasoning-in-continuous-space-for-unified-multimodal-mode]] — Unified Multimodal Models (UMMs) achieve remarkable success on diverse multimodal understanding and generation tasks, yet they still strugg…
- [[rectifying-latent-dynamics-inside-looped-transformers]] — We analyse the latent dynamics and identify two potential causes for this phenomenon: 1) an excessively large update in the first loop dire…
- [[compass-bridging-agentic-reasoning-and-dexterous-policies-via-co]] — On four real-world bimanual tasks, COMPASS improves the average success rate from 6.
- [[learning-video-foresight-reasoning-from-unlabeled-videos-via-on]] — On open-ended prediction and closed-ended planning, Future-OPSD improves base models by up to 14.
- [[envisioning-agentic-robotics-a-new-era-of-robotic-systems]] — The release of GPT-6 Astra marks the emergence of a new paradigm in robotics: agentic robotics.

## Tensions
- None noted yet.

## Related concepts
- [[agents]]
- [[video-reasoning]]
- [[transformers]]
- [[thinkmorph-ssl]]
- [[latent-reasoning]]
