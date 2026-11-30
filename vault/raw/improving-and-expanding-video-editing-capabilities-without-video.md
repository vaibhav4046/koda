# Improving and Expanding Video Editing Capabilities Without Videos

> https://huggingface.co/papers/2611.34941 (huggingface), filed 2026-11-30T13:58:38.531Z; raw backfilled 2026-11-30T14:55:06.264Z from the stored note (original abstract not cached)

## Abstract (as stored)
Image editing models can follow a wide range of instructions, but video editing models still lag behind, limited in part by the difficulty of collecting paired source and edited videos.

## Key claims (as stored)
- We introduce Image-to-Video Transfer (I2VT), which improves pretrained video editors and expands them to new editing tasks using an image editor.
- Although the video editor sees only single images during training, at test time it applies the improved and expanded capabilities to whole video clips while preserving temporal consistency.
- Our experiments across three different video editors show that I2VT improves existing editing capabilities and expands them to new tasks, and our models achieve state-of-the-art (SOTA) performance on both OpenVE-Bench and OpenVE++.
