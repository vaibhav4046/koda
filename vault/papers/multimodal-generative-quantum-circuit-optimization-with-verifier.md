---
title: "Multimodal Generative Quantum Circuit Optimization with Verifier-Guided Reinforcement Learning"
authors: ["Xiaodi Li","Linghui Chen","Tao Zhang"]
publishedAt: "2026-11-26"
source: "arxiv"
tags: ["quantum","quant-ph","cs.ai","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.35822"
doi: null
arxivId: "2611.35822"
validFrom: "2026-11-26"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.850Z"
summary: "Quantum circuit optimization replaces a circuit with an equivalent one using fewer costly operations: two-qubit gates, which dominate error on noisy hardware, and non-Clifford $T$ gates, which dominate fault-tolerant overhead."
---
# Multimodal Generative Quantum Circuit Optimization with Verifier-Guided Reinforcement Learning

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.35822

## TL;DR
Quantum circuit optimization replaces a circuit with an equivalent one using fewer costly operations: two-qubit gates, which dominate error on noisy hardware, and non-Clifford $T$ gates, which dominate fault-tolerant overhead.

## Key claims
- A size curriculum further extends training from short (20--100-gate) circuits up to 300 gates on 5--20 qubits.
- On held-out benchmarks, verifier-guided RL with curriculum training raises equivalence accuracy (pass@8) on 20--100-gate circuits from $67.
- 7\%$ under supervised learning to $94.

## Method
We formulate this task as graph-conditioned sequence-to-sequence generation and introduce \method{} (Graph-Augmented Fusion Transformer for Quantum circuit optimization), a multimodal GNN-Transformer that jointly encodes a source circuit's gate-token sequence and simplified ZX diagram in a Transformer encoder and autoregressively generates an optimized circuit.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[non-unitary-and-nonlinear-quantum-generative-large-model-design]]
- [[qpat-a-universal-quantum-machine-learning-framework-for-quantum]]
