"use client";

import type { ChatAnswer } from "@/lib/types";
import styles from "./Call.module.css";

interface CallCaptionsProps {
  heardLine: string;
  owlLine: string;
  answer: ChatAnswer | null;
  isThinking: boolean;
  error: string | null;
  hint: string;
}

/** Live captions: the user's words as recognised, the owl's words as spoken, sources as chips (never read aloud). */
export default function CallCaptions({ heardLine, owlLine, answer, isThinking, error, hint }: CallCaptionsProps) {
  return (
    <section className={styles.captions} aria-live="polite">
      {heardLine && <p className={styles.userLine}>{heardLine}</p>}
      {answer?.blocked && <p className={styles.blocked}>Blocked by guardrail: {answer.blocked}</p>}
      {isThinking && (
        <span className={styles.thinkingBreath} role="status" aria-label="KODA is thinking">
          <span />
          <span />
          <span />
        </span>
      )}
      {owlLine && !isThinking && <p className={styles.owlLine}>{owlLine}</p>}
      {answer && !isThinking && answer.citations.length > 0 && (
        <div className={styles.cites}>
          {answer.citations.map((c, i) => (
            <span key={c.id} className="chip chip-glow" title={c.snippet}>
              <span className="mono">[{i + 1}]</span> {c.title}
            </span>
          ))}
        </div>
      )}
      {error && <p className="error-line">{error}</p>}
      {!heardLine && !owlLine && !isThinking && !error && <p className={styles.hint}>{hint}</p>}
    </section>
  );
}
