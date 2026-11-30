# AliceAI-Foundation-80B-A3B-Base

> https://huggingface.co/papers/2611.34529 (huggingface), fetched 2026-11-30T14:58:05.241Z

## Abstract
We present AliceAI-Foundation-80B-A3B-Base, a mixture-of-experts language model with 80 billion total parameters and approximately 3 billion active parameters per token, trained from scratch at Yandex and released under the Apache 2.0 license. The model combines Kimi Delta Attention with full attention, uses Attention Residuals, and is trained with Muon. Training comprises general pretraining on 17.5 trillion tokens, two context-extension stages, and a dedicated stage for reasoning and agentic interaction. We describe the data collection and augmentation pipelines, evaluation protocols, architectural ablations, and scaling-law experiments. We identify the limitations of held-out training loss as a proxy for downstream performance and introduce an auxiliary loss on mixture-of-experts outputs to stabilize training at the predicted learning rate. Domain-specific data selection and augmentation improve factual knowledge, mathematics, and programming skills, while agent trajectories introduced during pretraining improve performance on agentic benchmarks after supervised fine-tuning. In zero-shot reasoning evaluation, the model achieves leading results among open base models of comparable size, with 88.7% pass@8 on IMO-AnswerBench and 82.9% pass@8 on LiveCodeBench v5-v6. To evaluate Russian-language factual knowledge, we introduce and release two benchmarks with their evaluation protocols: WikiWebFacts, which tests short factual questions drawn from encyclopedic sources and search queries, and HardMultiQA, which tests more demanding factual questions inspired by user interactions. Our model scores 86.5% on WikiWebFacts and 67.9% on HardMultiQA, compared with 83.2% and 65.4% for DeepSeek-V4-Flash-Base (284B total and 13B active parameters) and 72.8% and 54.5% for Nemotron-3-Super-120B-A12B-Base (120B total and 12B active parameters), outperforming both larger models on these benchmarks.

## Full text (sanitized)
Title: AliceAI-Foundation-80B-A3B-Base

URL Source: https://arxiv.org/html/2611.34529

Published Time: Thu, 26 Nov 2026 03:21:44 GMT

Markdown Content:
###### Abstract

We present AliceAI-Foundation-80B-A3B-Base, a mixture-of-experts language model with 80 billion total parameters and approximately 3 billion active parameters per token, trained from scratch at Yandex and released under the Apache 2.0 license. The model combines Kimi Delta Attention with full attention, uses Attention Residuals, and is trained with Muon. Training comprises general pretraining on 17.5 trillion tokens, two context-extension stages, and a dedicated stage for reasoning and agentic interaction. We describe the data collection and augmentation pipelines, evaluation protocols, architectural ablations, and scaling-law experiments underlying the final system. We identify the limitations of held-out training loss as a proxy for downstream performance and introduce an auxiliary loss on mixture-of-experts outputs to stabilize training at the predicted learning rate. Domain-specific data selection and augmentation improve factual knowledge, mathematics, and programming skills, while agent trajectories introduced during pretraining improve performance on agentic benchmarks after supervised fine-tuning. In zero-shot reasoning evaluation, the released model achieves leading results among open base models of comparable size, with 88.7% pass@8 on IMO-AnswerBench and 82.9% pass@8 on LiveCodeBench v5–v6. To evaluate Russian-language factual knowledge, we introduce and release two benchmarks with their evaluation protocols: WikiWebFacts, which tests short factual questions drawn from encyclopedic sources and search queries, and HardMultiQA, which tests more demanding factual questions inspired by user interactions. Our model scores 86.5% on WikiWebFacts and 67.9% on HardMultiQA, compared with 83.2% and 65.4% for DeepSeek-V4-Flash-Base (284B total and 13B active parameters) and 72.8% and 54.5% for Nemotron-3-Super-120B-A12B-Base (120B total and 12B active parameters), outperforming both larger models on these benchmarks.

The full author list and contributions are provided in Appendix A.

A Technical Report

## Introduction

We released the weights of AliceAI-Foundation-80B-A3B-Base under the Apache 2.0 license. We trained the model from random initialization at Yandex as part of our work toward a unified reasoning model for the Alice AI assistant.

In base-model evaluations, the model outperforms the larger DeepSeek-V4-Flash-Base and Nemotron-3-Super models on many factual, expert, mathematical, and programming tasks. It also improves on our previous proprietary Alice AI LLM 235B Base in factual knowledge, mathematics, programming, and long-context processing, despite having approximately 3× fewer total parameters and 7× fewer active parameters.

This release is based on our earlier work on Alice AI LLM, a proprietary model introduced in October 2025 and described in a Russian-language technical blog post 4 4 4[https://habr.com/ru/companies/yandex/articles/974594/](https://habr.com/ru/companies/yandex/articles/974594/) [[1](https://arxiv.org/html/2611.34529#Sx5 "References ‣ AliceAI-Foundation-80B-A3B-Base")]. Whereas that model was initialized from Qwen3-235B-A22B, the present model was trained from scratch. The entire development process, including rebuilding the training corpus, evaluating architectural alternatives, tuning hyperparameters, and preparing reasoning and agentic training data, took approximately six months.

Specifically we quantify the contributions of the corpus, architecture, and hyperparameters through sequential ablation experiments, training each configuration from scratch on 2 trillion tokens. We also report experiments that yielded no performance gains. Our evaluation analysis examines prompt sensitivity, automated grading, and how well base-model evaluations predict performance after post-training.

Several observations guided the final design. Held-out loss on the training distribution was a poor predictor of downstream benchmark rankings. Hyperparameters predicted by scaling laws exposed unstable growth in mixture-of-experts (MoE) activations, requiring a separate stabilization mechanism. Data augmentation methods effective in short continued-pretraining runs required substantial revision before they yielded gains in full-scale pretraining. Finally, reasoning traces alone were insufficient for strong agentic performance: adding tool interactions during pretraining improved subsequent supervised fine-tuning (SFT) and reinforcement learning (RL).

## 1. Main Results

We compare AliceAI-Foundation-80B-A3B-Base with Qwen3.5-35B-A3B-Base, GLM-4.5-Air-Base (106B-A12B), Nemotron-3-Super-120B-A12B-Base, DeepSeek-V4-Flash-Base (284B-A13B). Except for Qwen, these models have both more total and more active parameters than our model. Qwen has fewer total parameters and the same number of active parameters.

To better assess progress in factual knowledge, particularly knowledge relevant to Russian-speaking users, we also include our previous proprietary base model, Alice AI LLM 235B Base. Introduced in October 2025 and described in a Russian-language technical blog post [1]5 5 5[https://habr.com/ru/companies/yandex/articles/974594/](https://habr.com/ru/companies/yandex/articles/974594/), this model was developed through continued pretraining of Qwen3-235B-A22B 6 6 6[https://huggingface.co/Qwen/Qwen3-235B-A22B](https://huggingface.co/Qwen/Qwen3-235B-A22B) on several trillion tokens, with an emphasis on Russian-language capabilities. It provides a reference for evaluating whether our smaller model improves on a substantially larger predecessor developed for the same linguistic context.

All results for our model represent the final checkpoint after the reasoning stage. Agentic evaluations instead use a common SFT procedure, as described in Section[7](https://arxiv.org/html/2611.34529#S7.SS1 "7.1 Why a Separate Reasoning Stage? ‣ 7. Reasoning and Agentic Capabilities ‣ AliceAI-Foundation-80B-A3B-Base").

Our evaluations span factual knowledge, educational benchmarks, mathematics, programming, and long-context processing. For challenging mathematics and programming problems , we report pass@k, defined as the fraction of problems solved in at least one of k attempts. Evaluation protocols are detailed in Section[2](https://arxiv.org/html/2611.34529#S2.SS1 "2.1 General Protocol ‣ 2. Evaluation Methodology ‣ AliceAI-Foundation-80B-A3B-Base").

![Image 1: [Uncaptioned image]](https://arxiv.org/html/2611.34529v1/figures/overview.png)

Selected benchmark results (%). EduBench School is the unweighted mean of the Russian, literature, history, and English-subject scores; ExpertFactsQA is the mean of medicine and law. Individual benchmark results are given in Tables[1](https://arxiv.org/html/2611.34529#S1.SS1 "1.1 Knowledge, Reasoning, and Long-Context Performance ‣ 1. Main Results ‣ AliceAI-Foundation-80B-A3B-Base") and[2](https://arxiv.org/html/2611.34529#S1.SS2 "1.2 Zero-Shot Reasoning ‣ 1. Main Results ‣ AliceAI-Foundation-80B-A3B-Base"). The Alice 235B reasoning scores shown here are additional reference results not listed in Table[2](https://arxiv.org/html/2611.34529#S1.SS2 "1.2 Zero-Shot Reasoning ‣ 1. Main Results ‣ AliceAI-Foundation-80B-A3B-Base").

### 1.1 Knowledge, Reasoning, and Long-Context Performance

All measurements in this subsection use our internal evaluation infrastructure and vLLM inference with temperature 0 for every model. In Table[1](https://arxiv.org/html/2611.34529#S1.SS1 "1.1 Knowledge, Reasoning, and Long-Context Performance ‣ 1. Main Results ‣ AliceAI-Foundation-80B-A3B-Base"), the best result in each row is bold and the second-best distinct result is underlined.

Table 1: Knowledge and core-capability scores (%). Unless stated otherwise, evaluations use five demonstrations; CultCat uses four and code tasks use one. TriviaQA and MATH-500 use an LLM judge. MATH-500 uses extended reasoning demonstrations; BigCodeBench uses our revised tests. Best scores are shown in bold and second-best distinct scores are underlined.

| Benchmark | Lang. | AliceAI-Foundation-80B-A3B-Base | Alice AI LLM 235B Base | Qwen3.5-35B-A3B-Base | GLM-4.5-Air-Base (106B-A12B) | Nemotron-3-Super-120B-A12B-Base | DeepSeek-V4-Flash-Base (284B-A13B) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| _Factual knowledge_ |
| WikiWebFacts | RU | 86.5 | 86.2 | 62.4 | 70.2 | 72.8 | 83.2 |
| HardMultiQA | RU | 67.9 | 65.9 | 47.2 | 48.6 | 54.5 | 65.4 |
| CultCat | RU | 86.5 | 81.2 | 59.2 | 59.1 | 66.3 | 80.7 |
| TriviaQA | EN | 79.0 | 84.0 | 71.4 | 83.5 | 89.8 | 89.4 |
| _Education_ |
| EduBench Russian | RU | 74.2 | 71.1 | 42.9 | 39.0 | 44.0 | 67.7 |
| EduBench Literature | RU | 73.8 | 72.0 | 51.8 | 51.4 | 55.8 | 69.1 |
| EduBench History | RU | 82.0 | 76.7 | 65.9 | 62.8 | 70.2 | 76.9 |
| EduBench English | RU | 76.1 | 74.9 | 71.7 | 67.2 | 71.3 | 82.9 |
| _Expert knowledge_ |
| ExpertFactsQA Medicine | RU | 63.6 | 59.9 | 59.0 | 50.6 | 42.3 | 60.7 |
| ExpertFactsQA Law | RU | 49.6 | 46.5 | 27.9 | 22.5 | 24.3 | 40.5 |
| _Examinations_ |
| EGE CoT | RU | 90.5 | 93.3 | 84.7 | 77.8 | 84.3 | 90.3 |
| MMLU-Pro CoT | EN | 66.8 | 68.2 | 63.2 | 58.4 | 69.9 | 66.5 |
| SuperGPQA CoT | EN | 44.3 | 43.5 | 43.6 | 35.4 | 46.6 | 46.1 |
| _Mathematics_ |
| MATH-500 | EN | 91.1 | 72.6 | 81.9 | 60.2 | 84.8 | 80.7 |
| EduBench Math | RU | 79.3 | 75.3 | 80.0 | 56.9 | 69.7 | 76.3 |
| EduBench Math University | RU | 70.1 | 63.0 | 69.9 | 51.4 | 67.4 | 68.6 |
| _Programming_ |
| BigCodeBench 1-shot pass@1 | EN | 48.3 | 49.8 | 43.5 | 44.5 | 48.8 | 49.1 |
| LiveCodeBench v5-6 CoT 1-shot pass@1 | EN | 50.5 | 15.4 | 50.4 | 22.6 | 50.4 | 38.1 |
| _Long context_ |
| FinQA 128k | EN | 74.1 | 44.6 | 73.5 | 35.5 | 71.7 | 74.1 |
| LongMemEval 128k | EN | 64.6 | 31.4 | 55.6 | 50.6 | 64.8 | 68.0 |

Our model ranks first on eight of the ten factual, educational, and expert-knowledge benchmarks. It is particularly strong on Russian culture, language, literature, history, medicine, and law. On examination benchmarks, its performance is comparable to that of strong open models. It achieves the highest scores in this comparison on MATH-500, university mathematics, and the few-shot LiveCodeBench evaluation. It ties DeepSeek on FinQA 128K and is 0.2 percentage points behind second-ranked Nemotron on LongMemEval.

### 1.2 Zero-Shot Reasoning

We also evaluate performance on tasks requiring extended reasoning. DeepSeek-V4-Flash-Base is omitted from Table[2](https://arxiv.org/html/2611.34529#S1.SS2 "1.2 Zero-Shot Reasoning ‣ 1. Main Results ‣ AliceAI-Foundation-80B-A3B-Base"): its scores remained close to zero across the evaluation settings we tested. All models are evaluated using vLLM with temperature=1.0, repetition_penalty=1, and presence_penalty=1.5. The highest score in each row is shown in bold.

Table 3: Zero-shot reasoning evaluations (%). Best scores are bold.

| Benchmark | Lang. | AliceAI-Foundation-80B-A3B-Base | Qwen3.5-35B-A3B-Base | Nemotron-3-Super-120B-A12B-Base |
| --- | --- | --- | --- | --- |
| _Advanced reasoning_ |
| AIME 2026 pass@32 | EN | 96.7 | 96.7 | 90.0 |
| HMMT Feb 2026 pass@32 | EN | 96.9 | 87.9 | 66.7 |
| IMO-AnswerBench pass@8 | EN | 88.7 | 84.5 | 64.5 |
| Codeforces CPP pass@8 | EN | 68.9 | 73.7 | 56.6 |
| LiveCodeBench v5-6 pass@1 | EN | 60.4 | 51.9 | 34.7 |
| LiveCodeBench v5-6 pass@8 | EN | 82.9 | 82.1 | 59.8 |

Our model leads this comparison on IMO-AnswerBench, HMMT, and LiveCodeBench, and ties for first on AIME.

### 1.3 Availability

## 2. Evaluation Methodology

### 2.1 General Protocol

We evaluate each pretraining experiment across a broad range of capabilities: factual knowledge, mathematics, reasoning, demanding academic examinations, and long-context processing. Public benchmarks support comparisons with other models, but do not fully cover the capabilities relevant to our applications. Their scores can also
