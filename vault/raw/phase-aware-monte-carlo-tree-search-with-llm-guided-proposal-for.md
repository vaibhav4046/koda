# Phase-Aware Monte Carlo Tree Search with LLM-Guided Proposal for Multi-Objective Physical Design Tuning

> https://arxiv.org/abs/2611.37032 (arxiv), filed 2026-11-30T13:58:38.841Z; raw backfilled 2026-11-30T14:55:07.552Z from the stored note (original abstract not cached)

## Abstract (as stored)
Physical design tuning must search a large parameter space under a limited budget of expensive full-flow executions.

## Key claims (as stored)
- A surrogate screening policy predicts which candidates are worth executing, and an archive-aware tree policy allocates the evaluation budget to candidates expected to improve the Pareto front.
- Under the same budget, PILOT-Agent recovers clean-feasible Pareto fronts more accurately than Bayesian optimization and LLM-agent baselines, cutting hypervolume and coverage error by 31% and 52% over the strongest baselines.
- PILOT-Agent also consistently finds design points improving one PPA objective without degrading the others.
