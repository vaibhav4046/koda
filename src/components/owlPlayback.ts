/** Playback primitives for the avatar voice: one timed neural clip, or one browser speechSynthesis utterance. */
import { visemeAt, visemesForWord } from "@/lib/visemes";
import type { VisemeCue } from "@/lib/visemes";
import { blendMouth, boundaryWord } from "./avatars/lipsync";
import type { TimedClip } from "./avatars/lipsync";
import { mouthFromAnalyser, pickNaturalVoice, quantize } from "./owlAudio";
import type { Mouth } from "./owlAudio";

export interface AudioRig { ctx: AudioContext; audio: HTMLAudioElement; analyser: AnalyserNode }
/** `done` settles when playback ends; `cancel` ends it early (resolves `done`). */
export interface Playing { done: Promise<void>; cancel: () => void }

const CLOSED: Mouth = { open: 0, round: 0 };
const DECAY = 0.86;
const CLIP_GUARD_MS = 20_000;

export function createRig(): AudioRig {
  const ctx = new AudioContext();
  const audio = new Audio();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.5;
  ctx.createMediaElementSource(audio).connect(analyser);
  analyser.connect(ctx.destination);
  return { ctx, audio, analyser };
}

/**
 * Lip-sync: timed visemes from ElevenLabs alignment set the mouth shape at audio.currentTime, and the analyser on the
 * real audio sets how far it opens. Rejects on playback errors (NotAllowedError = autoplay blocked).
 */
export function playTimedClip({ audio, analyser, ctx }: AudioRig, { blob, visemes }: TimedClip, onMouth: (m: Mouth) => void, onStart?: () => void): Playing {
  const url = URL.createObjectURL(blob);
  audio.src = url;
  const freq = new Uint8Array(analyser.frequencyBinCount);
  const wave = new Float32Array(analyser.fftSize);
  let prev = CLOSED;
  let raf = 0;
  const tick = () => {
    prev = mouthFromAnalyser(analyser, freq, wave, ctx.sampleRate, prev);
    onMouth(visemes.length ? blendMouth(visemeAt(visemes, audio.currentTime), prev.open) : { open: quantize(prev.open), round: quantize(prev.round) });
    raf = requestAnimationFrame(tick);
  };
  let finish = () => undefined as void;
  const done = new Promise<void>((resolve, reject) => {
    // Safety net: a stalled decoder must never leave the avatar "speaking" forever.
    const guard = window.setTimeout(() => finish(), CLIP_GUARD_MS);
    finish = () => {
      window.clearTimeout(guard);
      cancelAnimationFrame(raf);
      URL.revokeObjectURL(url);
      resolve();
    };
    audio.onended = finish;
    audio.onerror = () => reject(new Error("audio playback failed"));
    void ctx.resume().then(() => audio.play()).then(() => {
      onStart?.();
      raf = requestAnimationFrame(tick);
    }, reject);
  });
  return { done, cancel: () => finish() };
}

/** Browser voice fallback: most natural voice of the avatar's gender, visemes approximated from word boundaries. */
export function playSynth(text: string, gender: "male" | "female", onMouth: (m: Mouth) => void): Playing {
  if (!("speechSynthesis" in window)) return { done: Promise.resolve(), cancel: () => undefined };
  let finish = () => undefined as void;
  const done = new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), gender);
    if (voice) u.voice = voice;
    u.rate = 1;
    u.pitch = 0.96 + Math.random() * 0.08; // a little variation between sentences sounds less robotic
    let env = 0;
    let raf = 0;
    let cues: VisemeCue[] = [];
    const started = performance.now();
    const now = () => (performance.now() - started) / 1000;
    u.onboundary = (e) => {
      env = 0.85;
      const { word, duration } = boundaryWord(text, e.charIndex, e.charLength);
      cues = visemesForWord(word, now(), duration);
    };
    finish = () => {
      cancelAnimationFrame(raf);
      resolve();
    };
    u.onend = finish;
    u.onerror = finish;
    const tick = () => {
      env *= DECAY;
      const t = now();
      const loud = Math.max(env, window.speechSynthesis.speaking ? 0.3 : 0);
      onMouth(cues.length ? blendMouth(visemeAt(cues, t), loud) : { open: quantize(loud * 0.5), round: quantize(0.5 + 0.5 * Math.sin(t * 4)) });
      raf = requestAnimationFrame(tick);
    };
    window.speechSynthesis.speak(u);
    raf = requestAnimationFrame(tick);
  });
  return { done, cancel: () => finish() };
}
