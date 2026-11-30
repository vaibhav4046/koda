---
concept: "Speech and audio"
aliases: ["Speech and audio"]
summary: "For audio, KVAE-Audio-Stereo (48 kHz) runs at a 50 Hz latent rate and wins over 70 % of quality comparisons against Stable Audio 3 and LTX-2.5."
sources: ["[[kvae-30-extending-tokenizers-capabilities-with-latent-alignment]]","[[semantic-sound-separation-with-latent-mixture-invariant-training]]","[[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]]"]
updated: "2026-11-30"
contradictions: 0
---
# Speech and audio

## Synthesis
For audio, KVAE-Audio-Stereo (48 kHz) runs at a 50 Hz latent rate and wins over 70 % of quality comparisons against Stable Audio 3 and LTX-2.5. In 2-D vision, KVAE-2D-3.0 matches the latent size of FLUX.2-VAE while achieving higher PSNR/SSIM and faster FID convergence. For 3-D video, KVAE-3D-3.0 compresses frames 32× spatially and 4× temporally, surpassing MiniMax-H3 in human preference tests. These results demonstrate that KVAE-3.0’s latent alignment yields superior generation across modalities. Latent MixIT learns source‑specific semantic embeddings from unlabeled mixtures, enabling prompt‑free, semantically grounded audio separation and zero‑shot audio‑text retrieval. ([[semantic-sound-separation-with-latent-mixture-invariant-training]]) The study analyzes how disfluencies and articulatory imprecision in spontaneous speech affect ASR accuracy across 13 male speakers of non‑standard British English, revealing significant speaker‑level variability. ([[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]])

## Sources
- [[kvae-30-extending-tokenizers-capabilities-with-latent-alignment]] — KVAE-Audio-Stereo (48 kHz) runs at 50 Hz latent rate and wins >70% of quality comparisons vs Stable Audio 3 and LTX‑2.5
- [[semantic-sound-separation-with-latent-mixture-invariant-training]] — Learns source embeddings without isolated source signals
- [[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]] — ASR error rates vary noticeably between the 13 speakers

## Tensions
- None noted yet.

## Related concepts
- [[latent-variable-models]]
