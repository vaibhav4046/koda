# VibePrevisBench: Evaluating Agentic Coding for 4D Scene Generation in Blender

> https://huggingface.co/papers/2611.15789 (huggingface), filed 2026-11-30T13:58:38.660Z; raw backfilled 2026-11-30T14:55:09.047Z from the stored note (original abstract not cached)

## Abstract (as stored)
Controllable real-world video generation models can condition on a rendered graybox proxy video, which fixes layout, motion and camera.

## Key claims (as stored)
- Coding agents can build such videos by reconstructing a 4D scene in Blender, yet no benchmark checks both these videos and the long, multi-shot scenes behind them.
- We introduce VibePrevisBench, a benchmark for 4D scene reconstruction: an agent turns a brief into an executable 4D scene and renders its proxy video.
- Its 242 tasks span four input kinds, including scripts, photos, continuations, and reference videos.
