# What Makes Good Data for Training Coding Agents? A Systematic Study on SWE-Gym

> https://huggingface.co/papers/2611.30207 (huggingface), filed 2026-11-30T13:58:38.801Z; raw backfilled 2026-11-30T14:55:09.268Z from the stored note (original abstract not cached)

## Abstract (as stored)
Reinforcement learning (RL) trains coding agents on software tasks whose hidden tests decide the reward, yet task collections check these tests only against the reference fix.

## Key claims (as stored)
- We find that unsolved often means mislabelled: 74% of the tasks that a 9B base model never solves have a test that rejects correct fixes (a false negative), versus 20% of those it sometimes solves.
- At equal size and matched difficulty, models trained on them score 2.
- 4 and 2.
