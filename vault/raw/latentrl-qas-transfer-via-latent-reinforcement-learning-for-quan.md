# LatentRL-QAS: Transfer via Latent Reinforcement Learning for Quantum Architecture Search

> https://arxiv.org/abs/2611.34634 (arxiv), filed 2026-11-30T13:58:38.468Z; raw backfilled 2026-11-30T14:55:06.526Z from the stored note (original abstract not cached)

## Abstract (as stored)
Reinforcement learning (RL) emerges as a prominent approach to quantum architecture search (QAS), the automated design of quantum circuits.

## Key claims (as stored)
- However, transferring what an agent has learned from one number of qubits to another is still weakly explored: the state, the action space and the neural network of a state-of-the-art RL-QAS agent all grow with the number of qubits, which makes transfer learning across qubit counts prohibitive.
- LatentRL-QAS discovers the five- and six-qubit AME states without being shown them and prepares them in 89-99% of evaluation episodes, whereas the baseline RL-QAS fails to find them with the same budget, even with a network 10 to 17 times larger.
- LatentRL-QAS remains robust under depolarizing noise with single-qubit gate errors amplified 10x and two-qubit gate errors 5x compared with IBM quantum hardware.
