# KVAE-3.0: Extending Tokenizers Capabilities with Latent Alignment

> https://huggingface.co/papers/2611.36545 (huggingface), filed 2026-11-30T12:54:46.142Z; raw backfilled 2026-11-30T14:55:06.430Z from the stored note (original abstract not cached)

## Abstract (as stored)
KVAE-3.0 introduces tokenizers for audio, image, and video that produce compact latent spaces and achieve higher quality generation than existing VAEs.

## Key claims (as stored)
- KVAE-Audio-Stereo (48 kHz) runs at 50 Hz latent rate and wins >70% of quality comparisons vs Stable Audio 3 and LTX‑2.5
- KVAE-2D-3.0 matches FLUX.2‑VAE latent size but attains higher PSNR/SSIM and faster FID convergence
- KVAE-3D-3.0 compresses video frames 32× spatially and 4× temporally, beating MiniMax‑H3 in human preference tests
