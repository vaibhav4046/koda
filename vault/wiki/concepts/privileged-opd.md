---
concept: "Privileged opd"
aliases: ["Privileged opd"]
summary: "Privileged on-policy distillation (OPD) trains a student model by having a teacher score the student’s own generated responses."
sources: ["[[more-informed-teachers-less-reliable-supervision-an-empirical-an]]"]
updated: "2026-11-30"
contradictions: 0
---
# Privileged opd

## Synthesis
Privileged on-policy distillation (OPD) trains a student model by having a teacher score the student’s own generated responses. Recent empirical work shows that adding gold evidence to the teacher’s input does not consistently improve OPD performance; for example, on HotpotQA, it actually lowers F1 by 2 points [[more-informed-teachers-less-reliable-supervision-an-empirical-an]]. Moreover, when the answer sequence used for OPD scoring is matched to that used in supervised fine-tuning, the resulting performance gap narrows to only 93% of the supervised baseline, indicating that OPD’s benefits are sensitive to the exact scoring protocol [[more-informed-teachers-less-reliable-supervision-an-empirical-an]].

## Sources
- [[more-informed-teachers-less-reliable-supervision-an-empirical-an]] — Across three complete development sets and three seeds, adding gold evidence does not reliably improve OPD; on HotpotQA, it reduces F1 by 2.

## Tensions
- None noted yet.

## Related concepts
- [[rag]]
