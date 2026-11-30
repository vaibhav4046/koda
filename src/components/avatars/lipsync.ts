/** Client lip-sync helpers: timed TTS clips (cached per avatar + sentence) and viseme/loudness blending. */
import type { AvatarId } from "@/lib/avatars";
import { VISEME_SHAPE } from "@/lib/visemes";
import type { Viseme, VisemeCue } from "@/lib/visemes";
import { request } from "../api";
import { quantize } from "../owlAudio";
import type { Mouth } from "../owlAudio";

export interface TimedClip { blob: Blob; visemes: VisemeCue[] }
interface TimedResponse { audio: string; type: string; visemes: VisemeCue[] }

const CLIP_CACHE_MAX = 60;
const clips = new Map<string, TimedClip>();

function toBlob(base64: string, type: string): Blob {
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return new Blob([bytes], { type });
}

/**
 * Audio + viseme cues for one sentence. Repeats (previews, the same greeting) come from this cache,
 * so they never reach /api/tts or ElevenLabs again. Throws ApiError (501 when no neural TTS is set up).
 */
export async function fetchTimedClip(text: string, avatar: AvatarId): Promise<TimedClip> {
  const key = `${avatar}\n${text}`;
  const hit = clips.get(key);
  if (hit) return hit;
  const res = await request("/api/tts?timing=1", { body: { text, avatar } });
  const data = (await res.json()) as TimedResponse;
  const clip = { blob: toBlob(data.audio, data.type), visemes: Array.isArray(data.visemes) ? data.visemes : [] };
  clips.set(key, clip);
  if (clips.size > CLIP_CACHE_MAX) clips.delete(clips.keys().next().value as string);
  return clip;
}

/** Shape comes from the timed viseme; loudness only scales how far the jaw opens. Pauses close the mouth. */
export function blendMouth(viseme: Viseme, loud: number): Mouth {
  const shape = VISEME_SHAPE[viseme];
  const open = shape.open * Math.min(1, 0.4 + loud * 0.9);
  return { open: quantize(open), round: shape.round, viseme };
}

const SECONDS_PER_LETTER = 0.07;

/** Word at a speechSynthesis boundary and a rough spoken duration (browsers give word starts, not lengths). */
export function boundaryWord(text: string, charIndex: number, charLength?: number): { word: string; duration: number } {
  const word = charLength ? text.slice(charIndex, charIndex + charLength) : (text.slice(charIndex).match(/^[\w']+/)?.[0] ?? "");
  return { word, duration: Math.max(0.12, word.length * SECONDS_PER_LETTER) };
}
