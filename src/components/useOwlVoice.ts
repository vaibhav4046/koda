import { useCallback, useEffect, useRef, useState } from "react";
import { AVATARS, DEFAULT_AVATAR } from "@/lib/avatars";
import type { AvatarId } from "@/lib/avatars";
import { visemeAt, visemesForWord } from "@/lib/visemes";
import type { VisemeCue } from "@/lib/visemes";
import { splitForSpeech, toSpeakable } from "@/lib/voice";
import { ApiError } from "./api";
import { blendMouth, boundaryWord, fetchTimedClip } from "./avatars/lipsync";
import type { TimedClip } from "./avatars/lipsync";
import { mouthFromAnalyser, pickNaturalVoice, quantize } from "./owlAudio";
import type { Mouth } from "./owlAudio";

export type { Mouth } from "./owlAudio";

export interface OwlVoice {
  mouth: Mouth;
  isSpeaking: boolean;
  /** Sentences spoken so far in the current reply (live captions). */
  spoken: string;
  /** True when the browser blocked audio until the user taps (mobile autoplay rules). */
  needsTap: boolean;
  unlock: () => void;
  /** `as` overrides the hook's avatar for this reply (the picker previews any avatar with one hook). */
  speak: (text: string, as?: AvatarId) => Promise<void>;
  stop: () => void;
}

const CLOSED: Mouth = { open: 0, round: 0 };
const DECAY = 0.86;
const CLIP_GUARD_MS = 20_000;

interface AudioRig { ctx: AudioContext; audio: HTMLAudioElement; analyser: AnalyserNode }

/**
 * Speaks a reply sentence by sentence: sentence 1 plays while sentence 2 is synthesised by /api/tts.
 * Lip-sync: timed visemes from ElevenLabs alignment set the mouth shape at audio.currentTime, and a Web Audio
 * analyser on the real audio sets how far it opens. Without neural TTS it falls back to the most natural
 * speechSynthesis voice of the avatar's gender, with visemes approximated from word boundaries.
 */
export function useOwlVoice(avatar: AvatarId = DEFAULT_AVATAR): OwlVoice {
  const [mouth, setMouth] = useState<Mouth>(CLOSED);
  const [isSpeaking, setSpeaking] = useState(false);
  const [spoken, setSpoken] = useState("");
  const [needsTap, setNeedsTap] = useState(false);
  const token = useRef(0);
  const raf = useRef(0);
  const rig = useRef<AudioRig | null>(null);
  const settle = useRef<(() => void) | null>(null);
  const blocked = useRef<string | null>(null);
  const useSynth = useRef(false);
  const current = useRef<AvatarId>(avatar);
  current.current = avatar;

  const ensureRig = useCallback((): AudioRig => {
    if (rig.current) return rig.current;
    const ctx = new AudioContext();
    const audio = new Audio();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.5;
    ctx.createMediaElementSource(audio).connect(analyser);
    analyser.connect(ctx.destination);
    rig.current = { ctx, audio, analyser };
    return rig.current;
  }, []);

  const halt = useCallback(() => {
    cancelAnimationFrame(raf.current);
    rig.current?.audio.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    settle.current?.();
    settle.current = null;
    setMouth(CLOSED);
    setSpeaking(false);
  }, []);

  const stop = useCallback(() => {
    token.current += 1;
    halt();
  }, [halt]);

  const playClip = useCallback(
    ({ blob, visemes }: TimedClip): Promise<void> => {
      const { audio, analyser, ctx } = ensureRig();
      const url = URL.createObjectURL(blob);
      audio.src = url;
      const freq = new Uint8Array(analyser.frequencyBinCount);
      const wave = new Float32Array(analyser.fftSize);
      let prev = CLOSED;
      const tick = () => {
        prev = mouthFromAnalyser(analyser, freq, wave, ctx.sampleRate, prev);
        setMouth(visemes.length ? blendMouth(visemeAt(visemes, audio.currentTime), prev.open) : { open: quantize(prev.open), round: quantize(prev.round) });
        raf.current = requestAnimationFrame(tick);
      };
      return new Promise<void>((resolve, reject) => {
        // Safety net: a stalled decoder must never leave the owl "speaking" forever.
        const guard = window.setTimeout(() => done(), CLIP_GUARD_MS);
        const done = () => {
          window.clearTimeout(guard);
          cancelAnimationFrame(raf.current);
          URL.revokeObjectURL(url);
          resolve();
        };
        settle.current = done;
        audio.onended = done;
        audio.onerror = () => reject(new Error("audio playback failed"));
        void ctx.resume().then(() => audio.play()).then(() => {
          raf.current = requestAnimationFrame(tick);
        }, reject);
      });
    },
    [ensureRig],
  );

  const speakSynth = useCallback((text: string, as: AvatarId): Promise<void> => {
    if (!("speechSynthesis" in window)) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), AVATARS[as].gender);
      if (voice) u.voice = voice;
      u.rate = 1;
      u.pitch = 0.96 + Math.random() * 0.08; // a little variation between sentences sounds less robotic
      let env = 0;
      let cues: VisemeCue[] = [];
      const started = performance.now();
      const now = () => (performance.now() - started) / 1000;
      u.onboundary = (e) => {
        env = 0.85;
        const { word, duration } = boundaryWord(text, e.charIndex, e.charLength);
        cues = visemesForWord(word, now(), duration);
      };
      const finish = () => {
        cancelAnimationFrame(raf.current);
        resolve();
      };
      u.onend = finish;
      u.onerror = finish;
      settle.current = finish;
      const tick = () => {
        env *= DECAY;
        const t = now();
        const loud = Math.max(env, window.speechSynthesis.speaking ? 0.3 : 0);
        setMouth(cues.length ? blendMouth(visemeAt(cues, t), loud) : { open: quantize(loud * 0.5), round: quantize(0.5 + 0.5 * Math.sin(t * 4)) });
        raf.current = requestAnimationFrame(tick);
      };
      window.speechSynthesis.speak(u);
      raf.current = requestAnimationFrame(tick);
    });
  }, []);

  const fetchClip = useCallback(async (sentence: string, as: AvatarId): Promise<TimedClip | null> => {
    if (useSynth.current) return null;
    try {
      return await fetchTimedClip(sentence, as);
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 501) useSynth.current = true;
      return null;
    }
  }, []);

  const speak = useCallback(
    async (text: string, as: AvatarId = current.current) => {
      stop();
      const mine = token.current;
      const sentences = splitForSpeech(toSpeakable(text));
      if (!sentences.length) return;
      setSpoken("");
      setSpeaking(true);
      const clips: Promise<TimedClip | null>[] = [];
      const clip = (i: number) => (clips[i] ??= i < sentences.length ? fetchClip(sentences[i], as) : Promise.resolve(null));
      for (let i = 0; i < sentences.length; i++) {
        void clip(i + 1); // synthesise the next sentence while this one plays
        const timed = await clip(i);
        if (mine !== token.current) return;
        setSpoken((s) => `${s} ${sentences[i]}`.trim());
        try {
          if (timed) await playClip(timed);
          else await speakSynth(sentences[i], as);
        } catch (e: unknown) {
          if (e instanceof DOMException && e.name === "NotAllowedError") {
            blocked.current = sentences.slice(i).join(" ");
            setNeedsTap(true);
            break;
          }
          if (mine === token.current) await speakSynth(sentences[i], as);
        }
        if (mine !== token.current) return;
      }
      if (mine === token.current) halt();
    },
    [fetchClip, halt, playClip, speakSynth, stop],
  );

  /** Must run inside a user gesture: creates/resumes the AudioContext and replays anything the browser blocked. */
  const unlock = useCallback(() => {
    const { ctx } = ensureRig();
    void ctx.resume();
    setNeedsTap(false);
    const pending = blocked.current;
    blocked.current = null;
    if (pending) void speak(pending);
  }, [ensureRig, speak]);

  useEffect(
    () => () => {
      token.current += 1;
      halt();
      void rig.current?.ctx.close();
      rig.current = null;
    },
    [halt],
  );

  return { mouth, isSpeaking, spoken, needsTap, unlock, speak, stop };
}
