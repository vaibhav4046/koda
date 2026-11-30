# ProxyGenBench: Benchmarking Proxy-Guided Video Generation

> https://huggingface.co/papers/2611.34457 (huggingface), filed 2026-11-30T13:58:38.470Z; raw backfilled 2026-11-30T14:55:07.681Z from the stored note (original abstract not cached)

## Abstract (as stored)
Recent video generators produce realistic videos, yet controlling how scenes unfold remains challenging.

## Key claims (as stored)
- Structural proxies, such as animated 3D blockouts, guide generation by specifying scene layout, motion, camera behavior, and event order.
- We introduce ProxyGenBench to study these interacting requirements, with 312 evaluation cases from 60 scenes across three scene tasks and controlled variations in proxy fidelity, text detail, and multimodal inputs.
- Experiments show that proxies improve spatiotemporal control, but greater proxy detail can coincide with poorer completion, while strong structural adherence does not ensure correct binding.
