import { useEffect, useRef, useState } from "react";
import { pickTranscript } from "@/lib/voice";
import { beginTurn, markStage } from "@/lib/voiceLatency";
import { openMic, startRecording, transcribe } from "./micCapture";
import type { Mic, Recording } from "./micCapture";
import { initialVad, isTurnOver, playback, rmsOf, vadStep } from "./owlAudio";
import { getSpeechRecognition } from "./speech-types";
import type { SpeechRecognitionEventLike, SpeechRecognitionLike } from "./speech-types";

const TICK_MS = 40;
/** Whisper's text replaces the browser's only if it is back this soon after the turn closes. */
const STT_WAIT_MS = 700;
/** Voice energy with no words for this long (a cough, a door) resets "hearing" and drops the recording. */
const IDLE_RESET_MS = 1500;

interface SpeechTurnOptions {
  /** Recognition runs only while true (call open and not muted). */
  isActive: boolean;
  /** Barge-in hook: fired on every accepted result, and when mic energy stays up > 180 ms while the avatar talks. */
  onUserSpeech: () => void;
  /** Fired with the full utterance once the user has gone quiet (~550 ms, ~350 ms after a question). */
  onTurn: (utterance: string) => void;
  /** Return true to drop a transcript (e.g. the owl hearing its own voice). */
  shouldIgnore?: (transcript: string) => boolean;
}

export interface SpeechTurns {
  isSupported: boolean;
  /** True from the first sound or result of an utterance until the turn closes. */
  isHearing: boolean;
  interim: string;
  error: string | null;
}

/**
 * Duplex turn-taking: Web Speech gives instant interim captions; an energy VAD on the (echo-cancelled) mic decides when
 * the user stopped talking and when they talk over the avatar; each utterance is also recorded and re-transcribed by
 * Whisper (/api/stt) for accurate technical terms. Without mic access it falls back to result timing.
 */
export function useSpeechTurns({ isActive, onUserSpeech, onTurn, shouldIgnore }: SpeechTurnOptions): SpeechTurns {
  const [isSupported, setSupported] = useState(true);
  const [isHearing, setHearing] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const callbacks = useRef({ onUserSpeech, onTurn, shouldIgnore });
  callbacks.current = { onUserSpeech, onTurn, shouldIgnore };

  useEffect(() => {
    setSupported(getSpeechRecognition() !== null);
  }, []);

  useEffect(() => {
    const Ctor = getSpeechRecognition();
    if (!isActive || !Ctor) return;

    let disposed = false;
    let finalText = "";
    let pendingText = "";
    let closedOnInterim = "";
    let lastResultAt = performance.now();
    let mic: Mic | null = null;
    let vad = initialVad(performance.now());
    let isVoice = false;
    let barged = false;
    let recording: Recording | null = null;
    let closing = false;
    const rec: SpeechRecognitionLike = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    void openMic().then((m) => {
      if (disposed) m?.close();
      else mic = m;
    });

    const closeTurn = async (endOfSpeechAt: number) => {
      closing = true;
      setHearing(false);
      setInterim("");
      // Some engines finalise late; if only interim words arrived, use them rather than drop the turn.
      const browser = (finalText || pendingText).trim();
      closedOnInterim = finalText ? "" : browser;
      pendingText = "";
      finalText = "";
      beginTurn("voice", endOfSpeechAt);
      const take = recording;
      recording = null;
      let utterance = browser;
      if (take) {
        const deadline = AbortSignal.timeout(STT_WAIT_MS);
        const blob = await take.stop();
        if (blob && !disposed) utterance = pickTranscript(browser, await transcribe(blob, deadline));
      }
      markStage("sttFinal");
      closing = false;
      if (utterance && !disposed) callbacks.current.onTurn(utterance);
    };

    const tick = window.setInterval(() => {
      const now = performance.now();
      if (mic) {
        const step = vadStep(vad, rmsOf(mic.analyser, mic.buf), now, playback.speaking);
        vad = step.state;
        isVoice = step.isVoice;
        if (step.bargeIn && !barged) {
          barged = true;
          callbacks.current.onUserSpeech(); // talk over the avatar: it stops at once
        }
        if (!isVoice) barged = false;
        if (isVoice && !closing && !recording && (!playback.speaking || step.bargeIn)) recording = startRecording(mic.stream);
        if (isVoice && !playback.speaking) setHearing(true);
      }
      const text = finalText || pendingText;
      const lastVoiceAt = mic ? vad.lastVoiceAt : lastResultAt;
      if (closing) return;
      if (isTurnOver({ now, lastVoiceAt, isVoiceNow: isVoice, text })) void closeTurn(lastVoiceAt);
      else if (!text && !isVoice && now - lastVoiceAt > IDLE_RESET_MS) {
        setHearing(false);
        recording?.discard();
        recording = null;
      }
    }, TICK_MS);

    rec.onresult = (e: SpeechRecognitionEventLike) => {
      let pending = "";
      let fresh = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        const text = r[0]?.transcript ?? "";
        if (r.isFinal) fresh += text;
        else pending += text;
      }
      const heard = `${fresh} ${pending}`.trim();
      if (!heard || callbacks.current.shouldIgnore?.(heard)) return;
      if (closedOnInterim && !pending && fresh.trim().toLowerCase() === closedOnInterim.toLowerCase()) {
        closedOnInterim = ""; // the late final for a turn we already answered
        return;
      }
      finalText = `${finalText} ${fresh}`.trim();
      pendingText = pending;
      lastResultAt = performance.now();
      callbacks.current.onUserSpeech();
      setHearing(true);
      setInterim(`${finalText} ${pending}`.trim());
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        disposed = true;
        setError("Microphone permission denied. Type instead.");
        setSupported(false);
      } else if (e.error !== "no-speech" && e.error !== "aborted") {
        setError(`Speech recognition: ${e.error}`);
      }
    };

    rec.onend = () => {
      if (disposed) return;
      try {
        rec.start();
      } catch {
        /* already started; Chrome throws InvalidStateError */
      }
    };

    try {
      rec.start();
      setError(null);
    } catch {
      setError("Speech recognition could not start.");
    }

    return () => {
      disposed = true;
      window.clearInterval(tick);
      recording?.discard();
      mic?.close();
      rec.onresult = null;
      rec.onend = null;
      rec.onerror = null;
      rec.abort();
      setHearing(false);
      setInterim("");
    };
  }, [isActive]);

  return { isSupported, isHearing, interim, error };
}
