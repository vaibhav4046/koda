import type { ReactNode } from "react";
import type { ChatAnswer, Citation } from "@/lib/types";
import CitationChip from "./CitationChip";
import Icon from "./Icon";
import Telemetry from "./Telemetry";
import styles from "./Studio.module.css";

const MARKER = /\[([a-z0-9][\w.-]*#\d+|\d+)\]/gi;
const MIN_MATCH_LEN = 8;

function norm(s: string): string {
  return s.replace(MARKER, "").replace(/\s+/g, " ").trim().toLowerCase();
}

function isUnsupported(sentence: string, unsupported: string[]): boolean {
  const s = norm(sentence);
  if (s.length < MIN_MATCH_LEN) return false;
  return unsupported.some((u) => {
    const n = norm(u);
    return n.length >= MIN_MATCH_LEN && (s.includes(n) || n.includes(s));
  });
}

/** Resolve a marker (`slug#n` or `n`) to a citation by id, then by position. */
function findCitation(marker: string, citations: Citation[]): { citation: Citation; index: number } | null {
  const byId = citations.findIndex((c) => c.id === marker || `${c.slug}#${c.id}` === marker);
  if (byId >= 0) return { citation: citations[byId], index: byId + 1 };
  const n = Number(/(\d+)$/.exec(marker)?.[1]);
  const slug = marker.includes("#") ? marker.split("#")[0] : null;
  const pool = slug ? citations.filter((c) => c.slug === slug) : citations;
  const hit = pool[n - 1] ?? pool[0];
  if (!hit) return null;
  return { citation: hit, index: citations.indexOf(hit) + 1 };
}

function renderWithChips(text: string, citations: Citation[], keyBase: string, enabled = true): ReactNode[] {
  if (!enabled) return [text.replace(MARKER, "").replace(/\s+/g, " ").trim()];
  return text.split(MARKER).map((part, i) => {
    if (i % 2 === 0) return part;
    const found = findCitation(part, citations);
    return found ? (
      <CitationChip key={`${keyBase}-${i}`} citation={found.citation} index={found.index} />
    ) : (
      `[${part}]`
    );
  });
}

function AnswerBody({ answer }: { answer: ChatAnswer }) {
  const paragraphs = answer.answer.split(/\n{2,}/).filter((p) => p.trim());
  return (
    <div className={styles.answerText}>
      {paragraphs.map((para, pi) => (
        <p key={pi}>
          {para.split(/(?<=[.!?])\s+/).map((sentence, si) => {
            const key = `${pi}-${si}`;
            const unsupported = isUnsupported(sentence, answer.unsupported);
            const body = renderWithChips(sentence, answer.citations, key, !unsupported);
            if (!unsupported) return <span key={key}>{body} </span>;
            return (
              <span key={key} className={styles.unsupported}>
                {body}{" "}
                <span className={`chip chip-danger ${styles.unsupportedPill}`}>unsupported</span>{" "}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}

export default function AnswerCard({ answer }: { answer: ChatAnswer }) {
  if (answer.blocked) {
    return (
      <div className={styles.blocked} role="alert">
        <div className={styles.blockedHead}>
          <Icon name="shield" size={16} />
          <span>Guardrail blocked this request</span>
        </div>
        <p>{answer.blocked}</p>
        <span className="mono">{answer.provider}</span>
      </div>
    );
  }
  return (
    <div className={styles.answer}>
      <AnswerBody answer={answer} />
      {answer.citations.length > 0 && (
        <div className={styles.sourcesRow} aria-label="Cited sources">
          {answer.citations.map((c, i) => (
            <span key={c.id + i} className={styles.sourceRef}>
              <CitationChip citation={c} index={i + 1} />
              <span className={styles.sourceTitle}>{c.title}</span>
            </span>
          ))}
        </div>
      )}
      <Telemetry answer={answer} />
    </div>
  );
}
