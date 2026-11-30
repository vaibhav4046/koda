"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { ChatAnswer } from "@/lib/types";
import { errorMessage, postJson } from "./api";
import AnswerCard from "./AnswerCard";
import Icon from "./Icon";
import ProofCapsule from "./ProofCapsule";
import styles from "./Studio.module.css";

interface Turn {
  id: number;
  question: string;
  answer?: ChatAnswer;
  error?: string;
  isPending: boolean;
}

interface ChatThreadProps {
  slugs: string[];
  /** Notebook workspace: suggested first questions shown as cards on an empty thread. */
  starters?: string[];
  /** Notebook workspace: the source count shown in the composer. */
  sourceLabel?: string;
}

export default function ChatThread({ slugs, starters, sourceLabel }: ChatThreadProps) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ block: "end", behavior: reduce ? "auto" : "smooth" });
  }, [turns]);

  const run = async (id: number, question: string) => {
    setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, isPending: true, error: undefined } : t)));
    try {
      const answer = await postJson<ChatAnswer>("/api/chat", {
        question,
        slugs: slugs.length ? slugs : undefined,
      });
      setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, answer, isPending: false } : t)));
    } catch (e: unknown) {
      setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, error: errorMessage(e), isPending: false } : t)));
    }
  };

  const send = (text = draft) => {
    const question = text.trim();
    if (!question) return;
    const id = ++nextId.current;
    setTurns((ts) => [...ts, { id, question, isPending: true }]);
    setDraft("");
    void run(id, question);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const busy = turns.some((t) => t.isPending);
  const latest = turns[turns.length - 1];
  const lastAnswer = busy ? undefined : latest?.answer && !latest.answer.blocked ? latest.answer : undefined;

  return (
    <section className={`panel ${styles.chat}`} aria-label="Ask the vault">
      {lastAnswer && (
        <ul className={`proof-row ${styles.proofRow}`} aria-label="Last answer">
          <ProofCapsule value={`${Math.round(lastAnswer.telemetry.compressionPct)}%`} label="Context saved" isLead />
          <ProofCapsule value={`${Math.round(lastAnswer.faithfulness <= 1 ? lastAnswer.faithfulness * 100 : lastAnswer.faithfulness)}%`} label="Faithful" />
        </ul>
      )}
      <div className={styles.thread} aria-live="polite">
        {turns.length === 0 && starters && (
          <div className={styles.chatEmpty}>
            <p className="display display-section">Let&apos;s start</p>
            <p className="muted">Every answer cites this notebook&apos;s sources. Unsupported sentences are flagged.</p>
            <div className={styles.starters}>
              {starters.map((q) => (
                <button key={q} type="button" className={styles.starter} onClick={() => send(q)}>
                  <Icon name="spark" size={14} />
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {turns.length === 0 && !starters && (
          <div className={styles.chatEmpty}>
            <span className="label">Ask the vault</span>
            <p className="muted">
              Answers cite the selected notes. Unsupported sentences are flagged.
            </p>
          </div>
        )}
        {turns.map((t) => (
          <article key={t.id} className={styles.turn}>
            <p className={styles.question}>{t.question}</p>
            {t.isPending && (
              <div className={styles.thinking}>
                <span className="spinner" aria-hidden="true" />
                <span>Retrieving and verifying</span>
              </div>
            )}
            {t.error && (
              <div className={styles.turnError}>
                <span className="error-line">{t.error}</span>
                <button type="button" className="btn btn-sm" onClick={() => void run(t.id, t.question)}>
                  <Icon name="refresh" size={13} />
                  Retry
                </button>
              </div>
            )}
            {t.answer && <AnswerCard answer={t.answer} />}
          </article>
        ))}
        <div ref={endRef} />
      </div>
      <form
        className={styles.composer}
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label htmlFor="studio-q" className="sr-only">
          Question
        </label>
        <textarea
          id="studio-q"
          className={`input ${styles.textarea}`}
          rows={2}
          placeholder={sourceLabel ? `Ask a question or create something · ${sourceLabel}` : slugs.length ? `Ask across ${slugs.length} selected notes` : "Ask across the whole vault"}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="btn btn-primary" disabled={!draft.trim() || busy} aria-label="Send question">
          <Icon name="send" size={15} />
        </button>
      </form>
    </section>
  );
}
