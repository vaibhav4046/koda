---
concept: "Vision encoder"
aliases: ["Vision encoder"]
summary: "Multi-page document vision-language models encode each page independently, creating a feature-level discontinuity at page boundaries: visual tokens are formed…"
sources: ["[[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]]"]
updated: "2026-11-30"
contradictions: 0
---
# Vision encoder

## Synthesis
Multi-page document vision-language models encode each page independently, creating a feature-level discontinuity at page boundaries: visual tokens are formed without access to content on adjacent pages, and the language model must reason over these page representations formed in isolation. ([[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]])

## Sources
- [[docseam-bidirectional-cross-page-encoding-for-multi-page-documen]] — After a supervised cross-page warm-up and multi-page fine-tuning with DocSEAM frozen, our 9B-parameter model achieves state-of-the-art resu…

## Tensions
- None noted yet.

## Related concepts
- [[long-context]]
