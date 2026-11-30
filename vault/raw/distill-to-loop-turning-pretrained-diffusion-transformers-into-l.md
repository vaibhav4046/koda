# Distill to Loop: Turning Pretrained Diffusion Transformers into Looped Models with Adjustable Depth

> https://huggingface.co/papers/2611.31977 (huggingface), filed 2026-11-30T13:58:38.807Z; raw backfilled 2026-11-30T14:55:04.586Z from the stored note (original abstract not cached)

## Abstract (as stored)
Looped transformers reuse one block of shared weights along the depth of the network.

## Key claims (as stored)
- Meanwhile, because a looped model produces an output after every loop, we also construct loop guidance between the outputs of different loop counts, which improves the generated samples at little extra compute.
- On SD3-medium, a looped student with about 37% of the teacher's parameters matches the teacher on average over GenEval, ImageReward, PickScore and HPSv2.
- 1 with two to four loops, and with two loops it uses about 58% of the teacher's compute.
