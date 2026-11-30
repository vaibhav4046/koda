"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { ChatAnswer } from "@/lib/types";
import { toSpeakable } from "@/lib/voice";
import { errorMessage, getJson, postJson } from "./api";
import CallCaptions from "./CallCaptions";
import CallControls from "./CallControls";
import Icon from "./Icon";
import OwlAvatar from "./OwlAvatar";
import { isLikelyEcho } from "./owlAudio";
import type { OwlState } from "./OwlAvatar";
import SelfView from "./SelfView";
import { useOwlVoice } from "./useOwlVoice";
import { useSpeechTurns } from "./useSpeechTurns";
import styles from "./Call.module.css";

interface CallModalProps {
  onClose: () => void;
}

const STATE_LABEL: Record<OwlState, string> = {
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
  idle: "Muted",
};

function formatElapsed(sec: number): string {
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}

export default function CallModal({ onClose }: CallModalProps) {
  const voice = useOwlVoice();
  const [isMuted, setMuted] = useState(false);
  const [isCamOn, setCamOn] = useState(true);
  const [isTyping, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [isThinking, setThinking] = useState(false);
  const [userLine, setUserLine] = useState("");
  const [answer, setAnswer] = useState<ChatAnswer | null>(null);
  const [queuedAt, setQueuedAt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const askId = useRef(0);
  const queued = useRef<string | null>(null);
  const spokenRef = useRef("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const { speak, stop } = voice;

  const ask = useCallback(
    async (question: string) => {
      const id = ++askId.current;
      stop();
      queued.current = null;
      setUserLine(question);
      setAnswer(null);
      setError(null);
      setThinking(true);
      try {
        const res = await postJson<ChatAnswer>("/api/chat", { question, mode: "voice" });
        if (id !== askId.current) return;
        setAnswer(res);
        if (!res.blocked) {
          queued.current = res.answer;
          setQueuedAt(Date.now());
        }
      } catch (e: unknown) {
        if (id === askId.current) setError(errorMessage(e));
      } finally {
        if (id === askId.current) setThinking(false);
      }
    },
    [stop],
  );

  const shouldIgnore = useCallback((heard: string) => voice.isSpeaking && isLikelyEcho(heard, spokenRef.current), [voice.isSpeaking]);

  const turns = useSpeechTurns({
    isActive: !isMuted,
    onUserSpeech: stop,
    onTurn: (utterance) => void ask(utterance),
    shouldIgnore,
  });

  // The owl only speaks once the user is silent; a queued answer waits for the gap.
  useEffect(() => {
    const text = queued.current;
    if (!text || turns.isHearing || isThinking) return;
    queued.current = null;
    spokenRef.current = text;
    void speak(text);
  }, [turns.isHearing, isThinking, queuedAt, speak]);

  // Open the call with a short, grounded greeting (last run, deadlines), like picking up the phone.
  useEffect(() => {
    const ctrl = new AbortController();
    getJson<{ greeting: string }>("/api/call", ctrl.signal)
      .then(({ greeting }) => {
        if (askId.current > 0) return; // the user already asked something
        queued.current = greeting;
        setQueuedAt(Date.now());
      })
      .catch(() => undefined); // no greeting is fine; the call still works
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const timer = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      window.clearInterval(timer);
    };
  }, [onClose]);

  const unlocked = useRef(false);
  const unlockOnce = () => {
    if (unlocked.current) return;
    unlocked.current = true;
    voice.unlock();
  };

  const submitDraft = (e: FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    if (!q) return;
    setDraft("");
    void ask(q);
  };

  const isIdle = isMuted || !turns.isSupported;
  const state: OwlState = voice.isSpeaking ? "speaking" : isThinking ? "thinking" : isIdle ? "idle" : "listening";
  const showInput = isTyping || !turns.isSupported;
  const heardLine = turns.isHearing ? turns.interim : userLine;
  const owlLine = voice.spoken || (answer && !answer.blocked && !voice.isSpeaking ? toSpeakable(answer.answer) : "");

  return (
    <div
      ref={dialogRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Voice call with KODA"
      tabIndex={-1}
      onPointerDown={unlockOnce}
    >
      <header className={styles.header}>
        <span className={styles.callName}>KODA</span>
        <span className={`${styles.statePill} ${styles[`pill_${state}`] ?? ""}`} aria-live="polite">
          <span className={styles.stateDot} />
          {turns.isSupported || state !== "idle" ? STATE_LABEL[state] : "Text mode"}
        </span>
        <span className={`mono ${styles.timer}`}>{formatElapsed(elapsed)}</span>
      </header>

      <main className={styles.stage}>
        <OwlAvatar mouth={voice.mouth} state={state} />
        {voice.needsTap && (
          <button type="button" className={`btn btn-primary ${styles.tapToStart}`} onClick={voice.unlock}>
            Tap to hear KODA
          </button>
        )}
      </main>

      <SelfView isEnabled={isCamOn} />

      <CallCaptions
        heardLine={heardLine}
        owlLine={owlLine}
        answer={answer}
        isThinking={isThinking}
        error={error ?? turns.error}
        hint={showInput ? "Type a question below." : "Ask about anything in your library."}
      />

      {showInput && (
        <form className={styles.textForm} onSubmit={submitDraft}>
          <input
            className="input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask KODA"
            aria-label="Question"
            autoFocus
          />
          <button type="submit" className="btn btn-primary" aria-label="Send question" disabled={!draft.trim()}>
            <Icon name="send" />
          </button>
        </form>
      )}

      <CallControls
        isMuted={isMuted}
        isCamOn={isCamOn}
        isTyping={showInput}
        canListen={turns.isSupported}
        onToggleMute={() => setMuted((m) => !m)}
        onToggleCam={() => setCamOn((c) => !c)}
        onToggleTyping={() => setTyping((t) => !t)}
        onEnd={onClose}
      />
    </div>
  );
}
