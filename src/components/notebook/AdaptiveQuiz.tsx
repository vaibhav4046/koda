"use client";

import { useCallback, useEffect, useState } from "react";
import type { Citation, QuizQuestion } from "@/lib/types";
import { errorMessage, getJson, postJson } from "../api";
import CitationChip from "../CitationChip";
import styles from "./Workspace.module.css";
import aq from "./AdaptiveQuiz.module.css";

type Level = "easy" | "medium" | "hard";

interface NextQuestion {
  questionId: string;
  concept: string;
  level: Level;
  reason: string;
  p: number;
  question: QuizQuestion;
  citations: Citation[];
  dueCount: number;
  concepts: { concept: string; p: number; due: boolean }[];
}

interface AnswerResult {
  pBefore: number;
  p: number;
  box: number;
  due: string;
}

const pct = (p: number): string => `${Math.round(p * 100)}%`;

function MasteryBars({ concepts }: { concepts: NextQuestion["concepts"] }) {
  return (
    <ul className={aq.bars} aria-label="Mastery per concept">
      {concepts.map((c) => (
        <li key={c.concept} className={aq.bar}>
          <span className={aq.barLabel}>{c.concept}{c.due && <span className={aq.dueDot} title="Due for review" />}</span>
          <span className={aq.track} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(c.p * 100)} aria-label={`${c.concept} mastery`}>
            <span className={aq.fill} style={{ transform: `scaleX(${c.p})` }} />
          </span>
          <span className="mono muted">{pct(c.p)}</span>
        </li>
      ))}
    </ul>
  );
}

/** One question at a time: picks the due/weakest concept, adapts level, shows the cited explanation. */
export default function AdaptiveQuiz({ scope }: { scope: string[] }) {
  const [q, setQ] = useState<NextQuestion | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [answered, setAnswered] = useState(0);

  const scopeKey = scope.join(",");
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = scopeKey ? `?slugs=${encodeURIComponent(scopeKey)}` : "";
      setQ(await getJson<NextQuestion>(`/api/quiz/next${qs}`));
      setPick(null);
      setResult(null);
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [scopeKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const answer = async (j: number) => {
    if (!q || pick !== null) return;
    setPick(j);
    try {
      const r = await postJson<AnswerResult>("/api/quiz/answer", { questionId: q.questionId, concept: q.concept, correct: j === q.question.answer, level: q.level });
      setResult(r);
      setAnswered((n) => n + 1);
      setQ({ ...q, concepts: q.concepts.map((c) => (c.concept === q.concept ? { ...c, p: r.p, due: false } : c)) });
    } catch (e: unknown) {
      setError(errorMessage(e));
    }
  };

  if (error) return <p className={styles.hint} role="alert">Adaptive quiz: {error}</p>;
  if (!q) return <p className={styles.hint}>{loading ? "Finding what to practise…" : ""}</p>;
  const correct = pick !== null && pick === q.question.answer;

  return (
    <div className={`${styles.study} ${aq.root}`} aria-live="polite" data-testid="adaptive-quiz">
      <div className={styles.studyHead}>
        <span className="chip chip-glow">{q.concept}</span>
        <span className={aq.level} data-level={q.level}>{q.level}</span>
        <span className="mono muted">{q.dueCount} due for review · {answered} answered</span>
      </div>
      <p className={aq.reason}>{q.reason}</p>
      <fieldset className={styles.question}>
        <legend>{q.question.question}</legend>
        {q.question.options.map((opt, j) => {
          const verdict = pick === null ? undefined : j === q.question.answer ? "right" : j === pick ? "wrong" : undefined;
          return (
            <button key={opt} type="button" className={styles.option} data-verdict={verdict} disabled={pick !== null} onClick={() => void answer(j)}>
              {opt}
            </button>
          );
        })}
        {pick !== null && (
          <p className={styles.explain}>
            {correct ? "Correct. " : "Not quite. "}
            {q.question.explain} {q.citations[0] && <CitationChip citation={q.citations[0]} index={1} />}
          </p>
        )}
      </fieldset>
      {result && (
        <p className="mono muted" data-testid="mastery-change">
          {q.concept}: {pct(result.pBefore)} → {pct(result.p)} · box {result.box} · next review {new Date(result.due).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
        </p>
      )}
      <MasteryBars concepts={q.concepts} />
      {pick !== null && (
        <button type="button" className={aq.next} onClick={() => void load()} disabled={loading}>
          {loading ? "Choosing…" : "Next question"}
        </button>
      )}
    </div>
  );
}
