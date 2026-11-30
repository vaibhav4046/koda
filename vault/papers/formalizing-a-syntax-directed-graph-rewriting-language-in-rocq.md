---
title: "Formalizing a Syntax-Directed Graph Rewriting Language in Rocq"
authors: ["Naoki Yamamoto","Kazunori Ueda"]
publishedAt: "2026-11-27"
source: "arxiv"
tags: ["cs.pl"]
status: "unread"
url: "https://arxiv.org/abs/2611.37927"
doi: null
arxivId: "2611.37927"
validFrom: "2026-11-27"
validUntil: null
supersedes: null
noveltyDelta: 0.803
filedAt: "2026-11-30T15:50:49.025Z"
summary: "Graph rewriting has emerged as a computational paradigm for handling dynamically evolving graph structures, which play an increasingly central role in programming and modeling languages."
---
# Formalizing a Syntax-Directed Graph Rewriting Language in Rocq

> Filed by KODA (extractive) from arxiv - https://arxiv.org/abs/2611.37927

## TL;DR
Graph rewriting has emerged as a computational paradigm for handling dynamically evolving graph structures, which play an increasingly central role in programming and modeling languages.

## Key claims
- Whereas most graph rewriting formalisms are based on algebraic graph transformation, LMNtal is a text-based graph rewriting language with syntax-directed semantics, making it accessible to programmers and amenable to standard programming-language techniques; however, a formally certified basis for LMNtal has been missing.
- In this paper, we formalize the syntax and semantics of LMNtal in the Rocq Proof Assistant, validate the implementation with illustrative examples, and prove several fundamental properties of LMNtal programs, including the admissibility of two structural congruence rules.
- Building on this formalization, we give the first formal proof that LMNtal's structural congruence coincides with graph isomorphism on the corresponding port graphs, for arbitrary well-formed (not only closed) terms with the same free links and in both directions, depending only on the standard classical-logic axioms of Rocq's standard library.

## Method
Whereas most graph rewriting formalisms are based on algebraic graph transformation, LMNtal is a text-based graph rewriting language with syntax-directed semantics, making it accessible to programmers and amenable to standard programming-language techniques; however, a formally certified basis for LMNtal has been missing.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in language, ternix, 9b.

## Related
- [[optimizing-locally-equivalent-graph-states-in-quantum-computing]]
- [[autonomous-quantum-machine-learning-via-riemannian-gradient-base]]
- [[on-the-computational-complexity-of-retrieval-augmented-generatio]]
