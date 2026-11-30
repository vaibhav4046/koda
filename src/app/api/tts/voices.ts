/** Server-side voice allowlist for /api/tts: callers pick a podcast host ("A"/"B") or an avatar, never a raw voice id. */
import { z } from "zod";
import { AVATARS, AVATAR_IDS } from "@/lib/avatars";
import type { AvatarId } from "@/lib/avatars";

/** Unknown keys (e.g. a raw `voiceId`) are stripped by zod, so only allowlisted voices can ever be used. */
export const TtsBody = z.object({ text: z.string().trim().min(1).max(2000), voice: z.enum(["A", "B"]).default("A"), avatar: z.enum(AVATAR_IDS).optional() });
export type HostVoice = z.infer<typeof TtsBody>["voice"];

// Premade voices (verified via GET /v1/voices): Chris "Charming, Down-to-Earth" and Jessica "Playful, Bright, Warm".
const HOST_VOICES: Record<HostVoice, string> = { A: "iP95p4xoKVk53GoZ742B", B: "cgSgspJ2msm6clMCkdW9" };

/** An avatar wins over the host voice; host voices can be overridden by ELEVENLABS_VOICE_A/B in .env. */
export function elevenVoiceFor({ voice, avatar }: { voice: HostVoice; avatar?: AvatarId }): string {
  if (avatar) return AVATARS[avatar].elevenVoiceId;
  return (voice === "A" ? process.env.ELEVENLABS_VOICE_A : process.env.ELEVENLABS_VOICE_B) ?? HOST_VOICES[voice];
}
