"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { ChatAnswer } from "@/lib/types";
import { errorMessage, getJson, postJson, request } from "./api";
import CitationChip from "./CitationChip";
import Icon from "./Icon";
import { useSpeechTurns } from "./useSpeechTurns";
import styles from "./Studio.module.css";

interface PodcastAskProps {
  /** Notebook scope for the grounded answer. */
  slugs: string[];
  /** Text the hosts are speaking now, so the mic does not mistake it for the user. */
  currentLine: string;
  /** Pause the hosts (button press or voice barge-in). */
  onInterrupt: () => void;
  /** Answer finished: resume the hosts where they stopped. */
  onDone: () => void;
}

type AskPhase = "idle" | "asking" | "thinking" | "speaking";

const CITE_RE = /\s*\[[a-z0-9][a-z0-9-]*#\d+\]/g;

/** Speak in the user's chief-of-staff voice (server picks it from the avatar id); browser voice if TTS is unavailable. */
async function speak(text: string, avatar: string | undefined, audioRef: { current: HTMLAudioElement | null }): Promise<void> {
  try {
    const res = await request("/api/tts", { body: { text, avatar } });
    const url = URL.createObjectURL(await res.blob());
    const audio = new Audio(url);
    audioRef.current = audio;
    await new Promise<void>((resolve) => {
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
      void audio.play().catch(() => resolve());
    });
    URL.revokeObjectURL(url);
  } catch {
    if (!("speechSynthesis" in window)) return;
    await new Promise<void>((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.onend = () => resolve();
      u.onerror = () => resolve();
      window.speechSynthesis.speak(u);
    });
  }
}

/** "Ask" inside the podcast: pause the hosts, answer from the notebook's sources in a third voice, then resume. */
export default function PodcastAsk({ slugs, currentLine, onInterrupt, onDone }: PodcastAskProps) {
  const [phase, setPhase] = useState<AskPhase>("idle");
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState<ChatAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMicOn, setMicOn] = useState(false);
  const [avatar, setAvatar] = useState<string | undefined>();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    getJson<{ settings: { avatar?: string } }>("/api/settings")
      .then((r) => setAvatar(r.settings.avatar))
      .catch(() => setAvatar(undefined));
    return () => audioRef.current?.pause();
  }, []);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    onInterrupt();
    setPhase("thinking");
    setError(null);
    setDraft("");
    try {
      const a = await postJson<ChatAnswer>("/api/chat", { question: q, mode: "voice", slugs: slugs.length ? slugs : undefined });
      setAnswer(a);
      setPhase("speaking");
      await speak(a.answer.replace(CITE_RE, ""), avatar, audioRef);
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
    setPhase("idle");
    onDone();
  };

  const speech = useSpeechTurns({
    isActive: isMicOn && phase !== "speaking" && phase !== "thinking",
    onUserSpeech: () => {
      if (phase === "idle") {
        onInterrupt();
        setPhase("asking");
      }
    },
    onTurn: (utterance) => void ask(utterance),
    shouldIgnore: (heard) => currentLine.toLowerCase().includes(heard.toLowerCase().slice(0, 24)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(draft);
  };

  return (
    <div className={styles.ask}>
      <div className={styles.askRow}>
        {phase === "idle" && (
          <button type="button" className="btn btn-sm" onClick={() => { onInterrupt(); setPhase("asking"); }}>
            <Icon name="spark" size={13} /> Ask
          </button>
        )}
        {speech.isSupported && (
          <button type="button" className="btn btn-ghost btn-sm" aria-pressed={isMicOn} onClick={() => setMicOn((m) => !m)} aria-label={isMicOn ? "Turn mic off" : "Turn mic on to interrupt by voice"}>
            <Icon name={isMicOn ? "mic" : "micOff"} size={13} />
            {isMicOn ? (speech.isHearing ? "Listening…" : "Mic on") : "Mic off"}
          </button>
        )}
        {phase === "thinking" && <span className="mono muted"><span className="spinner" aria-hidden="true" /> Checking the sources</span>}
      </div>
      {phase === "asking" && (
        <form className={styles.askForm} onSubmit={submit}>
          <label htmlFor="podcast-ask" className="sr-only">Your question for the hosts</label>
          <input id="podcast-ask" className="input" autoFocus placeholder={speech.interim || "Ask about what they just said"} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm" disabled={!draft.trim()}>Ask</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setPhase("idle"); onDone(); }}>Resume</button>
        </form>
      )}
      {error && <p className="error-line">{error}</p>}
      {answer && (
        <div className={styles.askAnswer} aria-live="polite">
          <span className="label">{phase === "speaking" ? "Answering" : "Answer"}</span>
          <p>{answer.answer.replace(CITE_RE, "")}</p>
          <div className={styles.askCites}>
            {answer.citations.map((c, i) => <CitationChip key={c.id} citation={c} index={i + 1} />)}
          </div>
        </div>
      )}
    </div>
  );
}
