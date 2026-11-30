---
title: "Non unitary and nonlinear quantum generative large model design and fast large-scale training without back propagation"
authors: ["Tianze Zhu","Xiaofeng Jiang","Min Liao","Luying Zhang","Ruixi Liu","Sen Kuang","Yongzhe Lin","Chenhao Zhou","Shuangwu Chen","Huasen He","Xiaobin Tan","Quan Zheng"]
publishedAt: "2026-11-22"
source: "arxiv"
tags: ["quantum","quant-ph","cs.ai","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.29571"
doi: null
arxivId: "2611.29571"
validFrom: "2026-11-22"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.348Z"
summary: "Transformer-based large models require huge computational and storage costs."
---
# Non unitary and nonlinear quantum generative large model design and fast large-scale training without back propagation

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.29571

## TL;DR
Transformer-based large models require huge computational and storage costs.

## Key claims
- The inference executions on the quantum hardware verify our model's 300-1000 times speed-up, and the measurements on the sequence-to-sequence tasks shows its learning ability.
- The training algorithm achieves only 25% complexity of the best SOTA quantum circuit training algorithms, especially this ratio decreases fast as the parameter scale increases.

## Method
Here we propose a fully quantum large model containing all the Transformer layers, implementing the non-unitary transformations through SVD-decomposition-based quantum circuits, and approximated nonlinear activation functions through pre-trained parameterized quantum circuits.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[a-quantum-duality-for-grokking-transformers]]
- [[ca-rag-constraint-aligned-retrieval-for-structurally-faithful-lo]]
