"use client";

import type { ChatAnswer } from "@/lib/types";
import styles from "./Call.module.css";

interface CallCaptionsProps {
  speakerName: string;
  heardLine: string;
  owlLine: string;
  answer: ChatAnswer | null;
  isThinking: boolean;
  error: string | null;
  hint: string;
}

/** Two clean caption lines with the speaker's name: the user as recognised, the avatar as spoken. Sources are chips, never read aloud. */
export default function CallCaptions({ speakerName, heardLine, owlLine, answer, isThinking, error, hint }: CallCaptionsProps) {
  const isEmpty = !heardLine && !owlLine && !isThinking && !error && !answer?.blocked;
  return (
    <section className={styles.captions} aria-live="polite" aria-label="Captions">
      {heardLine && (
        <p className={styles.capLine}>
          <span className={styles.capWho}>You</span>
          <span className={styles.userLine}>{heardLine}</span>
        </p>
      )}
      {answer?.blocked && <p className={styles.blocked}>Blocked by guardrail: {answer.blocked}</p>}
      {isThinking && (
        <p className={styles.capLine}>
          <span className={styles.capWho}>{speakerName}</span>
          <span className={styles.thinkingBreath} role="status" aria-label={`${speakerName} is thinking`}>
            <span />
            <span />
            <span />
          </span>
        </p>
      )}
      {owlLine && !isThinking && (
        <p className={styles.capLine}>
          <span className={styles.capWho}>{speakerName}</span>
          <span className={styles.owlLine}>{owlLine}</span>
        </p>
      )}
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
      {isEmpty && <p className={styles.hint}>{hint}</p>}
    </section>
  );
}
