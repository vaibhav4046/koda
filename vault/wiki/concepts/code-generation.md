---
concept: "Code generation"
aliases: ["code generation","code editing"]
summary: "ReelCodeBench evaluates how well large language models can reconstruct videos from pixels as code and then edit that code per natural-language instructions, re…"
sources: ["[[reelcodebench-can-frontier-llms-edit-what-they-rebuild]]","[[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]]"]
updated: "2026-11-30"
contradictions: 0
---
# Code generation

## Synthesis
ReelCodeBench evaluates how well large language models can reconstruct videos from pixels as code and then edit that code per natural-language instructions, revealing that even top models retain only about 60 % of intended edits [[reelcodebench-can-frontier-llms-edit-what-they-rebuild]]. In parallel, a survey on Retrieval-Augmented Code Generation examines repository-level approaches, highlighting a dynamic retrieve-generate loop and a unified analytical framework [[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]]. The survey categorizes methods by retrieval substrate, control regime, and evaluation setting, and discusses challenges such as scalability, reliability, and efficiency, though it does not report quantitative performance numbers.

## Sources
- [[reelcodebench-can-frontier-llms-edit-what-they-rebuild]] — 420 videos spanning 6 content types and 6 visual forms
- [[retrieval-augmented-code-generation-a-survey-with-focus-on-repos]] — No quantitative performance numbers are reported in the abstract

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
