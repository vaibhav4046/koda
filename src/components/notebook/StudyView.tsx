"use client";

import { useState } from "react";
import type { Citation, Flashcard, QuizQuestion, StudioResult } from "@/lib/types";
import CitationChip from "../CitationChip";
import styles from "./Workspace.module.css";

function Cite({ id, citations }: { id: string; citations: Citation[] }) {
  const idx = citations.findIndex((c) => c.id === id);
  return idx >= 0 ? <CitationChip citation={citations[idx]} index={idx + 1} /> : null;
}

function Cards({ cards, citations }: { cards: Flashcard[]; citations: Citation[] }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const flip = (i: number) =>
    setFlipped((f) => {
      const next = new Set(f);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  return (
    <ol className={styles.cards}>
      {cards.map((c, i) => (
        <li key={`${c.cite}-${i}`} className={styles.flash} data-flipped={flipped.has(i) ? "true" : undefined}>
          <button type="button" onClick={() => flip(i)} aria-label={flipped.has(i) ? "Show question" : "Show answer"}>
            <span className="label">{flipped.has(i) ? "Answer" : `Card ${i + 1}`}</span>
            <span className={styles.flashText}>{flipped.has(i) ? c.back : c.front}</span>
          </button>
          <Cite id={c.cite} citations={citations} />
        </li>
      ))}
    </ol>
  );
}

function Quiz({ quiz, citations }: { quiz: QuizQuestion[]; citations: Citation[] }) {
  const [picks, setPicks] = useState<Record<number, number>>({});
  const answered = Object.keys(picks).length;
  const score = quiz.filter((q, i) => picks[i] === q.answer).length;
  return (
    <div className={styles.quiz}>
      {quiz.map((q, i) => {
        const pick = picks[i];
        return (
          <fieldset key={`${q.cite}-${i}`} className={styles.question}>
            <legend>
              {i + 1}. {q.question}
            </legend>
            {q.options.map((opt, j) => {
              const verdict = pick === undefined ? undefined : j === q.answer ? "right" : j === pick ? "wrong" : undefined;
              return (
                <button key={opt} type="button" className={styles.option} data-verdict={verdict} disabled={pick !== undefined} onClick={() => setPicks((p) => ({ ...p, [i]: j }))}>
                  {opt}
                </button>
              );
            })}
            {pick !== undefined && (
              <p className={styles.explain}>
                {pick === q.answer ? "Correct. " : "Not quite. "}
                {q.explain} <Cite id={q.cite} citations={citations} />
              </p>
            )}
          </fieldset>
        );
      })}
      <p className="mono muted" aria-live="polite">
        {answered}/{quiz.length} answered · {score} correct
      </p>
    </div>
  );
}

/** Flashcards flip on click; quiz options lock after one pick and show the cited explanation. */
export default function StudyView({ result }: { result: StudioResult }) {
  return (
    <div className={styles.study} aria-live="polite">
      <div className={styles.studyHead}>
        <span className="chip chip-glow">{result.kind}</span>
        <span className="mono muted">{result.provider === "sandbox" ? "extractive" : result.provider}</span>
      </div>
      {result.cards && <Cards cards={result.cards} citations={result.citations} />}
      {result.quiz && <Quiz quiz={result.quiz} citations={result.citations} />}
    </div>
  );
}
