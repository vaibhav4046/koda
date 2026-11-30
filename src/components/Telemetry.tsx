import { RECOVERABILITY_TARGET, type ChatAnswer } from "@/lib/types";
import styles from "./Studio.module.css";

const num = new Intl.NumberFormat("en-US");

/** Accepts either a 0..1 fraction or a 0..100 percentage. */
function pct(v: number): string {
  const p = v <= 1 ? v * 100 : v;
  return `${p.toFixed(1)}%`;
}

/** Recoverability as a 0..1 fraction, whichever scale it arrives in. */
const fraction = (v: number): number => (v > 1 ? v / 100 : v);

export default function Telemetry({ answer }: { answer: ChatAnswer }) {
  const t = answer.telemetry;
  const rec = fraction(t.recoverability);
  const isRecovered = rec >= RECOVERABILITY_TARGET;
  const items: { label: string; value: string }[] = [
    { label: "sources", value: `${t.stage1Kept} / ${t.totalDocs}` },
    { label: "budget", value: `${num.format(t.packedTokens)} / ${num.format(t.tokenBudget)} tok` },
    { label: "faithfulness", value: pct(answer.faithfulness) },
    { label: "latency", value: `${num.format(Math.round(answer.latencyMs))} ms` },
    { label: "provider", value: answer.provider },
  ];
  return (
    <div className={styles.telemetryWrap}>
      <p className={styles.proof} aria-label="Context compression proof">
        <span className={styles.proofTokens}>
          <span className={styles.proofRaw}>{num.format(t.rawTokens)}</span>
          <span aria-hidden> → </span>
          <span className={styles.proofPacked}>{num.format(t.packedTokens)}</span> tok
        </span>
        <span className={styles.proofSep} aria-hidden>·</span>
        <span>
          <strong>{pct(t.compressionPct)}</strong> compressed
        </span>
        <span className={styles.proofSep} aria-hidden>·</span>
        <span className={isRecovered ? styles.proofOk : styles.proofWarn}>
          recoverability <strong>{rec.toFixed(2)}</strong> {isRecovered ? "✓" : `< ${RECOVERABILITY_TARGET}`}
        </span>
      </p>
      <dl className={styles.telemetry} aria-label="Answer telemetry">
        {items.map((it) => (
          <div key={it.label} className={styles.telItem}>
            <dt>{it.label}</dt>
            <dd className="mono">{it.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
