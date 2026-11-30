import { useCallback, useEffect, useRef, useState } from "react";
import { splitForSpeech, toSpeakable } from "@/lib/voice";
import { ApiError, request } from "./api";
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
  speak: (text: string) => Promise<void>;
  stop: () => void;
}

const CLOSED: Mouth = { open: 0, round: 0 };
const DECAY = 0.86;
const CLIP_GUARD_MS = 20_000;

interface AudioRig { ctx: AudioContext; audio: HTMLAudioElement; analyser: AnalyserNode }

/**
 * Speaks a reply sentence by sentence: sentence 1 plays while sentence 2 is synthesised by /api/tts.
 * Mouth shape comes from a Web Audio analyser on the real audio; if TTS is unavailable it falls back
 * to the most natural speechSynthesis voice, with the mouth driven by word boundaries.
 */
export function useOwlVoice(): OwlVoice {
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
    (blob: Blob): Promise<void> => {
      const { audio, analyser, ctx } = ensureRig();
      const url = URL.createObjectURL(blob);
      audio.src = url;
      const freq = new Uint8Array(analyser.frequencyBinCount);
      const wave = new Float32Array(analyser.fftSize);
      let prev = CLOSED;
      const tick = () => {
        prev = mouthFromAnalyser(analyser, freq, wave, ctx.sampleRate, prev);
        setMouth({ open: quantize(prev.open), round: quantize(prev.round) });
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

  const speakSynth = useCallback((text: string): Promise<void> => {
    if (!("speechSynthesis" in window)) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      const voice = pickNaturalVoice(window.speechSynthesis.getVoices());
      if (voice) u.voice = voice;
      u.rate = 1;
      u.pitch = 0.96 + Math.random() * 0.08; // a little variation between sentences sounds less robotic
      let env = 0;
      u.onboundary = () => {
        env = 0.85;
      };
      const finish = () => {
        cancelAnimationFrame(raf.current);
        resolve();
      };
      u.onend = finish;
      u.onerror = finish;
      settle.current = finish;
      const started = performance.now();
      const tick = () => {
        env *= DECAY;
        const t = performance.now() - started;
        const murmur = window.speechSynthesis.speaking ? 0.16 + 0.08 * Math.sin(t / 70) : 0;
        setMouth({ open: quantize(Math.max(env, murmur)), round: quantize(0.5 + 0.5 * Math.sin(t / 260)) });
        raf.current = requestAnimationFrame(tick);
      };
      window.speechSynthesis.speak(u);
      raf.current = requestAnimationFrame(tick);
    });
  }, []);

  const fetchClip = useCallback(async (sentence: string): Promise<Blob | null> => {
    if (useSynth.current) return null;
    try {
      const res = await request("/api/tts", { body: { text: sentence, voice: "A" } });
      return await res.blob();
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 501) useSynth.current = true;
      return null;
    }
  }, []);

  const speak = useCallback(
    async (text: string) => {
      stop();
      const mine = token.current;
      const sentences = splitForSpeech(toSpeakable(text));
      if (!sentences.length) return;
      setSpoken("");
      setSpeaking(true);
      const clips: Promise<Blob | null>[] = [];
      const clip = (i: number) => (clips[i] ??= i < sentences.length ? fetchClip(sentences[i]) : Promise.resolve(null));
      for (let i = 0; i < sentences.length; i++) {
        void clip(i + 1); // synthesise the next sentence while this one plays
        const blob = await clip(i);
        if (mine !== token.current) return;
        setSpoken((s) => `${s} ${sentences[i]}`.trim());
        try {
          if (blob) await playClip(blob);
          else await speakSynth(sentences[i]);
        } catch (e: unknown) {
          if (e instanceof DOMException && e.name === "NotAllowedError") {
            blocked.current = sentences.slice(i).join(" ");
            setNeedsTap(true);
            break;
          }
          if (mine === token.current) await speakSynth(sentences[i]);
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
