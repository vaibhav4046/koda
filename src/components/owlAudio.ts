/** Audio helpers for the avatar: amplitude + rough lip shape from an AnalyserNode, and natural voice picking. */
import type { Viseme } from "@/lib/visemes";

export interface Mouth {
  /** 0 closed .. 1 wide open (loudness). */
  open: number;
  /** 0 wide ("ee") .. 1 round ("oo"), from where the voice's energy sits in the spectrum. */
  round: number;
  /** Timed mouth shape from TTS alignment or word boundaries; absent means loudness-only lip-sync. */
  viseme?: Viseme;
}

/** Quantized to 0.05 so React skips identical frames. */
export const quantize = (v: number): number => Math.round(Math.min(1, Math.max(0, v)) * 20) / 20;

const bandEnergy = (freq: Uint8Array, hzPerBin: number, lo: number, hi: number): number => {
  let sum = 0;
  const end = Math.min(freq.length, Math.ceil(hi / hzPerBin));
  for (let i = Math.floor(lo / hzPerBin); i < end; i++) sum += freq[i];
  return sum;
};

/**
 * RMS loudness drives openness (fast attack, slower release, like a real jaw).
 * Low formant energy (250-900 Hz) vs high (1.8-4 kHz) approximates round vs spread lips.
 */
export function mouthFromAnalyser(analyser: AnalyserNode, freq: Uint8Array<ArrayBuffer>, wave: Float32Array<ArrayBuffer>, sampleRate: number, prev: Mouth): Mouth {
  analyser.getFloatTimeDomainData(wave);
  let sum = 0;
  for (const v of wave) sum += v * v;
  const level = Math.min(1, Math.sqrt(sum / wave.length) * 5.5);
  const open = level > prev.open ? prev.open * 0.35 + level * 0.65 : prev.open * 0.75 + level * 0.25;
  analyser.getByteFrequencyData(freq);
  const hzPerBin = sampleRate / 2 / freq.length;
  const low = bandEnergy(freq, hzPerBin, 250, 900);
  const high = bandEnergy(freq, hzPerBin, 1800, 4000);
  const target = low + high > 0 ? low / (low + high * 1.6) : prev.round;
  return { open, round: prev.round * 0.7 + target * 0.3 };
}

const PREFERRED = [/natural/i, /neural/i, /online/i, /google uk english/i, /samantha/i, /google us english/i, /daniel|karen|moira/i];
const ROBOTIC = /espeak|microsoft (david|zira|mark)(?! .*natural)|compact/i;

const FEMALE = /female|zira|aria|jenny|samantha|karen|moira|susan|hazel|libby|sonia|emma|michelle|ava|allison|serena|tessa|fiona|victoria|natasha|clara/i;
const MALE = /\bmale|david|mark|guy|daniel|ryan|george|christopher|eric|alex|fred|thomas|oliver|arthur|william|liam|andrew|brian|roger/i;

/** Most natural English voice available (matching `gender` when the name says so); avoids robotic OS defaults. */
export function pickNaturalVoice(voices: SpeechSynthesisVoice[], gender?: "male" | "female"): SpeechSynthesisVoice | undefined {
  const all = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const want = gender === "female" ? FEMALE : gender === "male" ? MALE : null;
  const matching = want ? all.filter((v) => want.test(v.name) && !(gender === "male" && FEMALE.test(v.name))) : all;
  const english = matching.length ? matching : all;
  for (const re of PREFERRED) {
    const hit = english.find((v) => re.test(v.name));
    if (hit) return hit;
  }
  return english.find((v) => !ROBOTIC.test(v.name)) ?? english[0];
}

const ECHO_OVERLAP = 0.7;
const words = (s: string): string[] => s.toLowerCase().match(/[a-z0-9']+/g) ?? [];

/** True when the mic mostly heard the owl's own words (speaker echo), so it should not count as barge-in. */
export function isLikelyEcho(heard: string, spoken: string): boolean {
  const said = new Set(words(spoken));
  const heardWords = words(heard);
  const echoed = heardWords.filter((w) => said.has(w)).length;
  return heardWords.length > 0 && echoed / heardWords.length >= ECHO_OVERLAP;
}
