import { useEffect, useRef, useState } from "react";
import { getSpeechRecognition } from "./speech-types";
import type { SpeechRecognitionEventLike, SpeechRecognitionLike } from "./speech-types";

// Reply after about a second of silence, like a person waiting for you to finish.
const SILENCE_MS = 1000;

interface SpeechTurnOptions {
  /** Recognition runs only while true (call open and not muted). */
  isActive: boolean;
  /** Fired on every accepted (interim or final) result: the barge-in hook. */
  onUserSpeech: () => void;
  /** Fired with the full utterance once the user has been silent for SILENCE_MS. */
  onTurn: (utterance: string) => void;
  /** Return true to drop a transcript (e.g. the owl hearing its own voice). */
  shouldIgnore?: (transcript: string) => boolean;
}

export interface SpeechTurns {
  isSupported: boolean;
  /** True from the first result of an utterance until the silence window closes. */
  isHearing: boolean;
  interim: string;
  error: string | null;
}

/** Continuous SpeechRecognition with silence-based turn-taking. */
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
    let silence: number | undefined;
    const rec: SpeechRecognitionLike = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    const closeTurn = () => {
      setHearing(false);
      setInterim("");
      // Some engines finalise late; if only interim words arrived, use them rather than drop the turn.
      const utterance = (finalText || pendingText).trim();
      closedOnInterim = finalText ? "" : utterance;
      pendingText = "";
      finalText = "";
      if (utterance) callbacks.current.onTurn(utterance);
    };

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
      callbacks.current.onUserSpeech();
      setHearing(true);
      setInterim(`${finalText} ${pending}`.trim());
      window.clearTimeout(silence);
      silence = window.setTimeout(closeTurn, SILENCE_MS);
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
      window.clearTimeout(silence);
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
