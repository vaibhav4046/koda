"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { ChatAnswer } from "@/lib/types";
import { AVATARS } from "@/lib/avatars";
import { toSpeakable } from "@/lib/voice";
import { errorMessage, getJson, postJson } from "./api";
import { useKoda } from "./KodaContext";
import AvatarPicker from "./avatars/AvatarPicker";
import { useSavedAvatar } from "./avatars/useSavedAvatar";
import CallCaptions from "./CallCaptions";
import CallControls from "./CallControls";
import CallFocusCards from "./CallFocusCards";
import type { FocusCard } from "./CallFocusCards";
import CallHeader from "./CallHeader";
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

export default function CallModal({ onClose }: CallModalProps) {
  const saved = useSavedAvatar();
  const { callFocus } = useKoda(); // "talk it through": these papers ground the greeting and every answer
  const focusSlugs = callFocus?.slugs.length ? callFocus.slugs : undefined;
  const focusQuery = new URLSearchParams(Object.entries({ focus: focusSlugs?.join(",") ?? "", origin: callFocus?.origin ?? "" }).filter(([, v]) => v)).toString();
  const voice = useOwlVoice(saved.avatar);
  const [isPicking, setPicking] = useState(false);
  const [isMuted, setMuted] = useState(false);
  const [isCamOn, setCamOn] = useState(true);
  const [isTyping, setTyping] = useState(false);
  const [hasCaptions, setCaptions] = useState(true);
  const [focusCards, setFocusCards] = useState<FocusCard[]>([]);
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
        // Streaming path speaks clause by clause as tokens arrive; null means it was cut off (barge-in).
        const streamed = voice.askStream ? await voice.askStream(question, { slugs: focusSlugs }).catch(() => undefined) : undefined;
        if (id !== askId.current) return;
        if (streamed !== undefined) {
          if (streamed) setAnswer(streamed);
          return;
        }
        const res = await postJson<ChatAnswer>("/api/chat", { question, mode: "voice", slugs: focusSlugs });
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
    [stop, focusSlugs, voice.askStream],
  );

  const shouldIgnore = useCallback((heard: string) => voice.isSpeaking && isLikelyEcho(heard, spokenRef.current), [voice.isSpeaking]);

  const turns = useSpeechTurns({
    isActive: !isMuted && !isPicking,
    onUserSpeech: stop,
    onTurn: (utterance) => void ask(utterance),
    shouldIgnore,
  });

  // The owl only speaks once the user is silent; a queued answer waits for the gap.
  useEffect(() => {
    const text = queued.current;
    if (!text || turns.isHearing || isThinking || isPicking) return;
    queued.current = null;
    spokenRef.current = text;
    void speak(text);
  }, [turns.isHearing, isThinking, isPicking, queuedAt, speak]);

  // Open the call with a short, grounded greeting (last run, deadlines), like picking up the phone,
  // once the saved avatar is known so the greeting comes in that avatar's voice.
  useEffect(() => {
    if (!saved.isReady) return;
    const ctrl = new AbortController();
    getJson<{ greeting: string; focus?: FocusCard[] }>(focusQuery ? `/api/call?${focusQuery}` : "/api/call", ctrl.signal)
      .then(({ greeting, focus }) => {
        setFocusCards(focus ?? []);
        if (askId.current > 0) return; // the user already asked something
        queued.current = greeting;
        setQueuedAt(Date.now());
      })
      .catch(() => undefined); // no greeting is fine; the call still works
    return () => ctrl.abort();
  }, [saved.isReady, saved.avatar, focusQuery]); // a newly chosen avatar introduces itself, unless the user already asked

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    const timer = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearInterval(timer);
    };
  }, []);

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
  const who = AVATARS[saved.avatar];
  const toggleMute = useCallback(() => setMuted((m) => !m), []);
  const toggleCaptions = useCallback(() => setCaptions((c) => !c), []);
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
      <main className={styles.stage}>
        <OwlAvatar mouth={voice.mouth} state={state} avatar={saved.avatar} />
        {voice.needsTap && (
          <button type="button" className={`btn btn-primary ${styles.tapToStart}`} onClick={voice.unlock}>
            Tap to hear {who.name}
          </button>
        )}
      </main>

      <CallHeader who={who} state={state} level={voice.mouth.open} isTextMode={!turns.isSupported} elapsed={elapsed} />
      <CallFocusCards cards={focusCards} />

      <SelfView isEnabled={isCamOn} />

      <div className={styles.dock}>
        {hasCaptions && (
          <CallCaptions speakerName={who.name} heardLine={heardLine} owlLine={owlLine} answer={answer} isThinking={isThinking} error={error ?? turns.error}
            hint={showInput ? "Type a question below." : focusCards.length ? "Ask about these papers." : "Ask about anything in your library."} />
        )}

      {showInput && (
        <form className={styles.textForm} onSubmit={submitDraft}>
          <input className="input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Ask ${who.name}`} aria-label="Question" autoFocus />
          <button type="submit" className="btn btn-primary" aria-label="Send question" disabled={!draft.trim()}>
            <Icon name="send" />
          </button>
        </form>
      )}

      <CallControls
        isMuted={isMuted}
        isCamOn={isCamOn}
        isTyping={showInput}
        hasCaptions={hasCaptions}
        canListen={turns.isSupported}
        isEnabled={!isPicking}
        onToggleMute={toggleMute}
        onToggleCam={() => setCamOn((c) => !c)}
        onToggleCaptions={toggleCaptions}
        onToggleTyping={() => setTyping((t) => !t)}
        onChangeAvatar={() => { stop(); setPicking(true); }}
        onEnd={onClose}
      />
      </div>

      {isPicking && (
        <AvatarPicker variant="sheet" current={saved.avatar} closeLabel="Back to call"
          onChosen={(id) => { saved.setAvatar(id); setPicking(false); }} onClose={() => setPicking(false)} />
      )}
    </div>
  );
}
