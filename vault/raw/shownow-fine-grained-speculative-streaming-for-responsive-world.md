# ShowNow: Fine-Grained Speculative Streaming for Responsive World Models

> https://huggingface.co/papers/2611.34693 (huggingface), filed 2026-11-30T13:58:38.522Z; raw backfilled 2026-11-30T14:55:08.531Z from the stored note (original abstract not cached)

## Abstract (as stored)
Interactive world models must generate video continuously while responding promptly to user actions.

## Key claims (as stored)
- On a single H100, our 5B model sustains 480p generation at 16 fps with eight prepared futures.
- In ViZDoom, the complete ShowNow deployment reduces median input-to-display latency from 620 to 208 ms relative to the native-block SolarWM-FT deployment.
- Matched-policy experiments reduce restart empty ticks from 1.
