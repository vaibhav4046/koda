---
title: "LatentRL-QAS: Transfer via Latent Reinforcement Learning for Quantum Architecture Search"
authors: ["Maria Ilektra Plakitsi","Sebastian Feld","Akash Kundu"]
publishedAt: "2026-11-25"
source: "arxiv"
tags: ["quantum","quant-ph","cs.ai","cs.lg","preloaded"]
status: "unread"
url: "https://arxiv.org/abs/2611.34634"
doi: null
arxivId: "2611.34634"
validFrom: "2026-11-25"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.468Z"
summary: "Reinforcement learning (RL) emerges as a prominent approach to quantum architecture search (QAS), the automated design of quantum circuits."
---
# LatentRL-QAS: Transfer via Latent Reinforcement Learning for Quantum Architecture Search

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from arxiv - https://arxiv.org/abs/2611.34634

## TL;DR
Reinforcement learning (RL) emerges as a prominent approach to quantum architecture search (QAS), the automated design of quantum circuits.

## Key claims
- However, transferring what an agent has learned from one number of qubits to another is still weakly explored: the state, the action space and the neural network of a state-of-the-art RL-QAS agent all grow with the number of qubits, which makes transfer learning across qubit counts prohibitive.
- LatentRL-QAS discovers the five- and six-qubit AME states without being shown them and prepares them in 89-99% of evaluation episodes, whereas the baseline RL-QAS fails to find them with the same budget, even with a network 10 to 17 times larger.
- LatentRL-QAS remains robust under depolarizing noise with single-qubit gate errors amplified 10x and two-qubit gate errors 5x compared with IBM quantum hardware.

## Method
However, transferring what an agent has learned from one number of qubits to another is still weakly explored: the state, the action space and the neural network of a state-of-the-art RL-QAS agent all grow with the number of qubits, which makes transfer learning across qubit counts prohibitive.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[qpat-a-universal-quantum-machine-learning-framework-for-quantum]]
- [[non-unitary-and-nonlinear-quantum-generative-large-model-design]]
