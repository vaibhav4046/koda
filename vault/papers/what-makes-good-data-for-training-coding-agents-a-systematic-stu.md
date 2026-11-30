---
title: "What Makes Good Data for Training Coding Agents? A Systematic Study on SWE-Gym"
authors: ["Yikai Zhang","Mai Xu","Yunbei Zhang","Qirui Jin","Kenan Li","Yuwen Jia","Jinwei Yao","Xiangyu Zhang","Jielun Tan","Jin Pan","Zijian Jin","Xiao Sun"]
publishedAt: "2026-11-23"
source: "huggingface"
tags: ["llm agents","reinforcement learning","coding agents","reward labels","hidden tests","preloaded"]
status: "unread"
url: "https://huggingface.co/papers/2611.30207"
doi: null
arxivId: "2611.30207"
validFrom: "2026-11-23"
validUntil: null
supersedes: null
noveltyDelta: 1
filedAt: "2026-11-30T13:58:38.801Z"
summary: "Reinforcement learning (RL) trains coding agents on software tasks whose hidden tests decide the reward, yet task collections check these tests only against the reference fix."
---
# What Makes Good Data for Training Coding Agents? A Systematic Study on SWE-Gym

> Preloaded by the operator (bulk_preload, extractive summary, not the autonomous agent) from huggingface - https://huggingface.co/papers/2611.30207

## TL;DR
Reinforcement learning (RL) trains coding agents on software tasks whose hidden tests decide the reward, yet task collections check these tests only against the reference fix.

## Key claims
- We find that unsolved often means mislabelled: 74% of the tasks that a 9B base model never solves have a test that rejects correct fixes (a false negative), versus 20% of those it sometimes solves.
- At equal size and matched difficulty, models trained on them score 2.
- 4 and 2.

## Method
We ask what makes a task good training data, focusing on the correctness of its reward labels.

## Limitations
Not stated in the abstract (extractive mode); check the paper's limitations section.

## Why it matters to you
Matches your interests in retrieval-augmented generation, long context, LLM agents.

## Related
- [[playfulness-as-feedback-for-agentic-game-development]]
- [[pyrua-dex-learning-programmatic-policies-for-dexterous-bimanual]]
