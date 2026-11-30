"use client";

import { useEffect, useRef, useState } from "react";
import type { PodcastLine } from "@/lib/types";
import { request } from "./api";
import Icon from "./Icon";
import styles from "./Studio.module.css";

type Phase = "idle" | "playing" | "paused";

interface Voices {
  A: SpeechSynthesisVoice | null;
  B: SpeechSynthesisVoice | null;
}

/** Two distinct voices, English first. If only one exists, pitch/rate separate the hosts. */
function pickVoices(): Voices {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return { A: null, B: null };
  const all = window.speechSynthesis.getVoices();
  const en = all.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const pool = en.length ? en : all;
  const A = pool[0] ?? null;
  const B = pool.find((v) => v.name !== A?.name) ?? A;
  return { A, B };
}

export default function PodcastPlayer({ script }: { script: PodcastLine[] }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [current, setCurrent] = useState(-1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const useTtsRef = useRef(true);
  const sessionRef = useRef(0);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);

  const releaseAudio = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  };

  const stop = () => {
    sessionRef.current += 1;
    releaseAudio();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPhase("idle");
    setCurrent(-1);
  };

  useEffect(() => stop, []); // eslint-disable-line react-hooks/exhaustive-deps -- unmount cleanup only

  useEffect(() => {
    if (current < 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lineRefs.current[current]?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [current]);

  const speakFallback = (line: PodcastLine, onDone: () => void) => {
    if (!("speechSynthesis" in window)) {
      onDone();
      return;
    }
    const voices = pickVoices();
    const u = new SpeechSynthesisUtterance(line.text);
    const voice = voices[line.host];
    if (voice) u.voice = voice;
    const sameVoice = voices.A?.name === voices.B?.name;
    u.pitch = sameVoice ? (line.host === "A" ? 1.1 : 0.8) : 1;
    u.rate = sameVoice && line.host === "B" ? 1.05 : 1;
    u.onend = onDone;
    u.onerror = onDone;
    window.speechSynthesis.speak(u);
  };

  const playLine = async (i: number, session: number) => {
    if (session !== sessionRef.current) return;
    if (i >= script.length) {
      stop();
      return;
    }
    setCurrent(i);
    const line = script[i];
    const next = () => void playLine(i + 1, session);
    if (useTtsRef.current) {
      try {
        const res = await request("/api/tts", { body: { text: line.text, voice: line.host } });
        const blob = await res.blob();
        if (session !== sessionRef.current) return;
        releaseAudio();
        urlRef.current = URL.createObjectURL(blob);
        const audio = new Audio(urlRef.current);
        audioRef.current = audio;
        audio.onended = next;
        await audio.play();
        return;
      } catch {
        // 501 or any TTS failure: switch to Web Speech for the rest of the session.
        useTtsRef.current = false;
      }
    }
    if (session === sessionRef.current) speakFallback(line, next);
  };

  const toggle = () => {
    if (phase === "playing") {
      audioRef.current?.pause();
      if ("speechSynthesis" in window) window.speechSynthesis.pause();
      setPhase("paused");
      return;
    }
    if (phase === "paused") {
      void audioRef.current?.play();
      if ("speechSynthesis" in window) window.speechSynthesis.resume();
      setPhase("playing");
      return;
    }
    const session = ++sessionRef.current;
    setPhase("playing");
    void playLine(0, session);
  };

  return (
    <div className={styles.podcast}>
      <div className={styles.podcastControls}>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={toggle}
          aria-label={phase === "playing" ? "Pause podcast" : "Play podcast"}
        >
          <Icon name={phase === "playing" ? "pause" : "play"} size={13} />
          {phase === "playing" ? "Pause" : phase === "paused" ? "Resume" : "Play"}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={stop} disabled={phase === "idle"}>
          Stop
        </button>
        <span className="mono muted">
          {current >= 0 ? current + 1 : 0} / {script.length}
        </span>
      </div>
      <ol className={styles.script}>
        {script.map((line, i) => (
          <li
            key={i}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            className={`${styles.line} ${i === current ? styles.lineActive : ""}`}
            aria-current={i === current ? "true" : undefined}
          >
            <span className={`${styles.host} ${line.host === "B" ? styles.hostB : ""}`}>{line.host}</span>
            <span>{line.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
