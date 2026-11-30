---
concept: "Speech and audio"
aliases: ["Speech and audio"]
summary: "Latent MixIT learns source-specific semantic embeddings from unlabeled mixtures, enabling prompt-free, semantically grounded audio separation and zero-shot aud…"
sources: ["[[kvae-30-extending-tokenizers-capabilities-with-latent-alignment]]","[[semantic-sound-separation-with-latent-mixture-invariant-training]]","[[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]]","[[auditing-and-adapting-knnguard-for-long-context-prompts]]"]
updated: "2026-11-30"
contradictions: 0
---
# Speech and audio

## Synthesis
Latent MixIT learns source-specific semantic embeddings from unlabeled mixtures, enabling prompt-free, semantically grounded audio separation and zero-shot audio-text retrieval [[semantic-sound-separation-with-latent-mixture-invariant-training]]. The study also shows that disfluencies and articulatory imprecision in spontaneous speech significantly affect ASR accuracy across 13 male speakers of non-standard British English, revealing substantial speaker-level variability [[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]]. Additionally, kNNGuard’s performance on long prompts is restored by training-free fixes: dual-bank routing raises long-context LE AUROC to 0.828, and fused kNNGuard FE improves to 0.886 with no latency cost [[auditing-and-adapting-knnguard-for-long-context-prompts]].

## Sources
- [[kvae-30-extending-tokenizers-capabilities-with-latent-alignment]] — KVAE-Audio-Stereo (48 kHz) runs at 50 Hz latent rate and wins >70% of quality comparisons vs Stable Audio 3 and LTX‑2.5
- [[semantic-sound-separation-with-latent-mixture-invariant-training]] — Learns source embeddings without isolated source signals
- [[investigating-the-effect-of-spontaneous-speech-features-on-by-sp]] — ASR error rates vary noticeably between the 13 speakers
- [[auditing-and-adapting-knnguard-for-long-context-prompts]] — Standard kNNGuard LE AUROC drops from 0.742 to 0.554 on >1000‑token inputs

## Tensions
- None noted yet.

## Related concepts
- [[latent-variable-models]]
- [[long-context]]
