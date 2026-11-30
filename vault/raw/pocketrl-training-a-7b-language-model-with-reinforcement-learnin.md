# PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090

> https://huggingface.co/papers/2611.37942 (huggingface), fetched 2026-11-30T14:58:06.341Z

## Abstract
It is now common to post-train large language models with reinforcement learning with verifiable rewards (RLVR), but its heavy memory use, and hence high cost, is an important bottleneck for RLVR research and a major expense in training frontier models. We introduce PocketRL, a low-cost, memory-efficient RLVR code base that trains a 7B model on a single RTX 5090 and a 27B model on only four, without CPU offloading. PocketRL combines two ideas. First, we project each layer's gradient and optimizer state onto a small basis fitted to the layer's input activations by a QR factorisation, which we call ActGRA, and show that such a basis retains far more of the gradient than the random projections used in prior work. Second, we propose training on 16-bit weights with half an extra byte per weight that carries the rounding error, which prevents small updates from being lost. The same 16-bit weights are used for inference, which saves further memory. Together, these methods reduce memory use for training a 7B model by 84%. This enables us to train a competitive 7B model in less than 8 hours on a single RTX 5090 for just $4.71, less than 9% of the cost of training comparable models. PocketRL also reduces the cost of a 27B training step by more than 77% compared with similar code bases. We open-source our PocketRL code base.

## Full text (sanitized)
Title: Training a 7B Language Model with Reinforcement Learning on One RTX 5090

URL Source: https://arxiv.org/html/2611.37942

Published Time: Mon, 30 Nov 2026 05:55:53 GMT

Markdown Content:
27-Nov-2026

###### Abstract

It is now common to post-train large language models with reinforcement learning with verifiable rewards (RLVR), but its heavy memory use, and hence high cost, is an important bottleneck for RLVR research and a major expense in training frontier models. We introduce PocketRL, a low-cost, memory-efficient RLVR code base that trains a 7B model on a single RTX 5090 and a 27B model on only four, without CPU offloading. PocketRL combines two ideas. First, we project each layer’s gradient and optimizer state onto a small basis fitted to the layer’s input activations by a QR factorisation, which we call ActGRA, and show that such a basis retains far more of the gradient than the random projections used in prior work. Second, we propose training on 16-bit weights with half an extra byte per weight that carries the rounding error, which prevents small updates from being lost. The same 16-bit weights are used for inference, which saves further memory. Together, these methods reduce memory use for training a 7B model by 84%. This enables us to train a competitive 7B model in less than 8 hours on a single RTX 5090 for just $4.71, less than 9% of the cost of training comparable models. PocketRL also reduces the cost of a 27B training step by more than 77% compared with similar code bases. We open-source our PocketRL code base.

1 1 footnotetext: This work extends a human-verified finding made by an [rStation](https://rstation.ai/) agent as part of our [Autonomous Research Program](https://dualverse.ai/auto_research). See Section[6](https://arxiv.org/html/2611.37942#S6 "6 AI Use ‣ PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090") for a discussion of AI use.

Figure 1: Training cost against accuracy of released 7B models. MATH-500 accuracy and estimated cost of the training run for PocketRL-7B and six released models trained from the same base model. The base model uses greedy decoding (50.0%) because its accuracy is lower with sampling (30.2%). All seven trained models use avg@8 at temperature 1. Table[3](https://arxiv.org/html/2611.37942#S3.T3 "Table 3 ‣ 3.2 Performance ‣ 3 Experiments ‣ PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090") gives the scores on all six test sets.

## 1 Introduction

Reinforcement learning with verifiable rewards (RLVR), in which a model is rewarded when a program verifies its answer, is now a standard stage in the post-training of large language models [[1](https://arxiv.org/html/2611.37942#bib.bib1)][[2](https://arxiv.org/html/2611.37942#bib.bib2)]. It is also memory-intensive: Oat-Zero and SimpleRL-Zoo train 7B models on eight A100s and sixteen H100s, respectively [[3](https://arxiv.org/html/2611.37942#bib.bib3)][[4](https://arxiv.org/html/2611.37942#bib.bib4)], and recent work shows that a 27B model can be fitted on eight H100s [[5](https://arxiv.org/html/2611.37942#bib.bib5)]. The memory goes mainly to two things: (i) the optimizer state of the dense gradient update, which for Adam is several times the size of the weights, and (ii) the weights themselves, which training typically requires in 32-bit precision so that small updates are not lost. Public code bases also usually keep a separate 16-bit copy of the weights for inference, which speeds up generation but uses more memory. An important question is whether these memory costs can be reduced without losing accuracy or speed, so that RLVR runs on far fewer GPUs or on consumer-grade GPUs.

Figure 2: Cost of 100 RL steps in common RLVR code bases. Each bar is the cheaper of a code base’s RTX 5090 and H100 configurations, with GPUs selected according to optimized budget available (GPU count in parentheses; Table[2](https://arxiv.org/html/2611.37942#S3.T2 "Table 2 ‣ 3.1 Memory and cost ‣ 3 Experiments ‣ PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090")). Each RL step uses the same workload: 16 prompts with eight sampled answers each, of up to 3,000 tokens.

For the first problem, the optimizer state, LoRA [[6](https://arxiv.org/html/2611.37942#bib.bib6)] is a potential mitigation. LoRA trains a small low-rank adapter in place of the weights, which removes most of the optimizer state. However, this confines the weights to a fixed low-rank change. To allow every weight to be trained, a promising direction is gradient compression [[7](https://arxiv.org/html/2611.37942#bib.bib7)][[8](https://arxiv.org/html/2611.37942#bib.bib8)], which stores the gradient and optimizer state in a low-rank projection. LoGRA [[5](https://arxiv.org/html/2611.37942#bib.bib5)] is one example, in which the gradient and optimizer state are compressed with random projections, which saves more memory than LoRA at the same rank. However, a random projection retains only a small fraction of each gradient and may reduce accuracy as a result.

To improve the fraction of the gradient retained in gradient compression, we propose ActGRA, in which the projection is fitted to each layer’s input activations instead of being random. The gradient of a layer is a weighted sum of the layer’s activations, and these activations are concentrated in a few directions, so the gradient often concentrates in the same directions. Therefore, ActGRA finds these activation directions with one QR factorisation and projects the gradient onto them. At rank 128, ActGRA retains 45% of the gradient, against 7% for a random projection, and reaches higher accuracy than LoGRA (79.9 \pm 0.6% against 77.6 \pm 0.4% on MATH-500 at update 500, 7B model).

For the second problem, the 32-bit training weights, we propose to replace the training weights with 16-bit ones and to use half an extra byte per weight to store each update at higher precision, so that small updates are still retained. Since inference typically uses 16-bit weights, the same 16-bit training weights can be used directly for inference, saving a separate copy of the weights. Together with ActGRA, this lowers the persistent memory cost of training a 7B model by 84% compared with standard dense training (Table[1](https://arxiv.org/html/2611.37942#S2.T1 "Table 1 ‣ 2.2 Training with a Quantized Rounding Remainder ‣ 2 PocketRL ‣ PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090")).

We combine all of the above into PocketRL, a low-cost RLVR code base. PocketRL trains a 7B model on a single RTX 5090 and a 27B model on only four. PocketRL saves 47% to 88% of the cost of a training step compared with the average cost across other code bases at each model size (Figure[2](https://arxiv.org/html/2611.37942#S1.F2 "Figure 2 ‣ 1 Introduction ‣ PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090")). PocketRL-7B achieves similar performance to other released 7B models for $4.71, or 8.7% of the training cost of the next-cheapest model ($54, Figure[1](https://arxiv.org/html/2611.37942#S0.F1 "Figure 1 ‣ PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090")). Our contributions are as follows.

* •
Open-source repository. We release PocketRL, a low-cost, efficient RLVR code base that reduces the cost of a training step by 47% to 88% and that the research community can build on.

* •
Significant memory reduction. Our method reduces memory use for training a 7B model by 84%, enabling us to train a 7B model on one RTX 5090 and a 27B model on four RTX 5090s.

* •
Better gradient compression. We propose ActGRA, a gradient compression method that retains more of the gradient than the random projections used in prior work. We also provide a theoretical analysis of ActGRA.

* •
Competitive model. PocketRL-7B achieves accuracy comparable to that of other released 7B models at less than 9% of the training cost of comparable models.

## 2 PocketRL

PocketRL consists of two key elements (Figure[3](https://arxiv.org/html/2611.37942#S2.F3 "Figure 3 ‣ 2 PocketRL ‣ PocketRL: Training a 7B Language Model with Reinforcement Learning on One RTX 5090")). The first is ActGRA, which compresses gradients by fitting projection directions to each layer’s input activations, reducing the memory needed by the optimiser. The second is to use the same 16-bit weights for training and inference, with half a byte per weight to represent the rounding remainder so small updates are not lost.

Figure 3: Overview of PocketRL. (a) ActGRA projects each layer’s gradient onto a basis Q fitted to its activations and lifts the update back into the full weight matrix. (b) Generation and training share the 16-bit inference weights. Training keeps a rounding remainder for each weight.

### 2.1 ActGRA

#### Compressing Gradient.

We consider how to compress the gradient during the backward pass. Take a linear layer with weight matrix W\in\mathbb{R}^{d\times k} as an example. Its gradient is

G=\sum_{t}g_{t}x_{t}^{\top}\in\mathbb{R}^{d\times k},(1)

where the sum runs over all tokens t in the batch, x_{t}\in\mathbb{R}^{k} is the layer’s input activation at token t, and g_{t}\in\mathbb{R}^{d} is the gradient of the loss with respect to the layer’s output at that token. Standard training with Adam [[9](https://arxiv.org/html/2611.37942#bib.bib9)] stores G and two moment buffers of the same size as W for every matrix, leading to high memory usage.

To reduce memory usage, gradient compression stores the gradient in a lower-dimensional space by projecting it along r\ll k directions. Let Q\in\mathbb{R}^{k\times r} be the projection basis whose columns are these r orthonormal directions. The coordinates of the projected gradient in the span of Q are

S=GQ=\sum_{t}g_{t}\,(Q^{\top}x_{t})^{\top}\in\mathbb{R}^{d\times r}.(2)

Note that we need not compute G to obtain S during backpropagation, as we simply need to compute the projected activations Q^{\top}x_{t}, as shown in the second form above. This saves memory because the gradient buffer stores dr entries instead of dk.

The remaining question is thus how to choose a good projection basis Q. LoGRA [[5](https://arxiv.org/html/2611.37942#bib.bib5)] proposes using a random matrix. At each update, it independently samples each entry as +1/\sqrt{r} or -1/\sqrt{r} with equal probability. This random matrix is cheap to obtain, but projecting onto its span discards a large portion of the gradient on average. We thus consider how to choose a better projection basis Q in the following.

#### Fitting the basis to the activations.

Each row of the weight gradient G is a weighted sum of the layer activations x_{t} and therefore lies in their span. Because this span generally exceeds r independent directions, we aim to choose Q to capture as much of the activations’ squared norm as possible using r orthonormal vectors. To that end, we propose ActGRA, which applies the randomized range finder of [Halko et al. [10]](https://arxiv.org/html/2611.37942#bib.bib10). Specifically, we stack N token activations drawn from sampled sequences of the current batch into the rows of X_{\mathrm{fit}}\in\mathbb{R}^{N\times k}, draw an r\times N matrix \Omega of independent standard Gaussian entries, and compute

Z=(1/\sqrt{N})\,\Omega X_{\mathrm{fit}},\qquad Z^{\top}=QR.(3)

Each row of Z mixes the sampled layer activations at random, and so directions that account for more of the activations’ squared norm tend to appear more strongly in these mixtures. We can then use QR factorization to extract an orthonormal basis Q for the span of these mixtures.

#### Theoretical Analysis of ActGRA.

To compare projection bases Q, we define the retention ratio \rho(Q)=\lVert GQ\rVert_{F}^{2}/\lVert G\rVert_{F}^{2} as the fraction of the squared gradient norm retained by the projection, assuming a nonzero gradient G and orthonormal columns in Q\in\math
