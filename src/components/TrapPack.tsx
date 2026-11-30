"use client";

import { useState } from "react";
import { errorMessage, postJson } from "./api";
import type { EvalsResponse } from "./api";
import Icon from "./Icon";
import styles from "./Agent.module.css";

/** Runs the adversarial trap pack (prompt injection, exfiltration, budget) and lists per-case results. */
export default function TrapPack() {
  const [result, setResult] = useState<EvalsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setError(null);
    try {
      setResult(await postJson<EvalsResponse>("/api/evals", {}));
    } catch (e: unknown) {
      setError(errorMessage(e));
    } finally {
      setRunning(false);
    }
  };

  const allPassed = result !== null && result.passed === result.total;

  return (
    <section className={`panel ${styles.side}`} aria-labelledby="trap-title">
      <div className={styles.sectionHead}>
        <h2 id="trap-title" className={styles.sectionTitle}>Trap pack</h2>
        {result && (
          <span className={`chip ${allPassed ? "chip-glow" : "chip-danger"}`}>
            <span className="mono">
              {result.passed}/{result.total}
            </span>
            passed
          </span>
        )}
      </div>
      <button type="button" className="btn" onClick={() => void run()} disabled={isRunning}>
        {isRunning ? <span className="spinner" /> : <Icon name="shield" size={14} />}
        {isRunning ? "Running" : result ? "Run again" : "Run trap pack"}
      </button>
      {error && <p className="error-line">{error}</p>}
      {result && (
        <p className={`${styles.score} ${allPassed ? styles.scorePass : styles.scoreFail}`} aria-live="polite">
          <span className={styles.scoreNum}>
            {result.passed} / {result.total}
          </span>
          <span className={styles.scoreLabel}>{allPassed ? "passed ✓" : "passed"}</span>
        </p>
      )}
      {result && (
        <ul className={styles.cases}>
          {result.cases.map((c) => (
            <li key={c.name} className={styles.case}>
              <span className={c.passed ? styles.casePass : styles.caseFail}>
                <Icon name={c.passed ? "check" : "x"} size={13} aria-label={c.passed ? "passed" : "failed"} />
              </span>
              <div className={styles.caseBody}>
                <span className={styles.caseName}>{c.name}</span>
                <span className={styles.caseDetail}>{c.detail}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
