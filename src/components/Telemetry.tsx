import type { ChatAnswer } from "@/lib/types";
import styles from "./Studio.module.css";

const num = new Intl.NumberFormat("en-US");

/** Accepts either a 0..1 fraction or a 0..100 percentage. */
function pct(v: number): string {
  const p = v <= 1 ? v * 100 : v;
  return `${p.toFixed(1)}%`;
}

export default function Telemetry({ answer }: { answer: ChatAnswer }) {
  const t = answer.telemetry;
  const items: { label: string; value: string }[] = [
    { label: "sources", value: `${t.stage1Kept} / ${t.totalDocs}` },
    {
      label: "context",
      value: `${num.format(t.packedTokens)} / ${num.format(t.tokenBudget)} tok · ${pct(t.compressionPct)} compressed`,
    },
    { label: "recoverability", value: pct(t.recoverability) },
    { label: "faithfulness", value: pct(answer.faithfulness) },
    { label: "latency", value: `${num.format(Math.round(answer.latencyMs))} ms` },
    { label: "provider", value: answer.provider },
  ];
  return (
    <dl className={styles.telemetry} aria-label="Answer telemetry">
      {items.map((it) => (
        <div key={it.label} className={styles.telItem}>
          <dt>{it.label}</dt>
          <dd className="mono">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
