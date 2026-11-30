import ProofCapsule from "@/components/ProofCapsule";
import s from "./Landing.module.css";

const SAFETY = [
  { title: "Kill switch", body: "One click aborts in-flight network and model calls, blocks every write and makes MCP return 503. It survives restarts." },
  { title: "Approvals for deletes", body: "Deleting or overwriting a note is parked until a human approves it. A deny discards it." },
  { title: "Hash-chained audit trail", body: "Every write lands in an append-only SHA-256 chain, with a verifier you can run to catch tampering." },
  { title: "Never reaches out", body: "Email, posting and spending are blocked outright. Per-run caps limit writes and model calls." },
] as const;

/** Truthful proof capsules (no testimonials or logos) followed by the safety controls, on a paper band. */
export default function ProofSafety() {
  return (
    <>
      <section className={s.section} aria-labelledby="proof-title">
        <div className={s.sectionHead}>
          <h2 id="proof-title" className={`display ${s.h2}`}>
            Proof, <em className={s.neon}>not praise</em>
          </h2>
          <p className={s.sectionLede}>
            No quotes or logos here. These numbers come from files in the repo that you can regenerate yourself.
          </p>
        </div>
        <ul className={`proof-row ${s.proofRow}`}>
          <ProofCapsule value="9/9" label="trap cases passed" isLead />
          <ProofCapsule value="47" label="kept of 10,000 docs" />
          <ProofCapsule value="2,498" label="tokens, 2,500 cap" />
          <ProofCapsule value="$0.00" label="sample run cost" />
        </ul>
        <p className={`mono ${s.proofSource}`}>
          npm run evals → traces/trap-pack-results.json · npm run bench → traces/context-bench.json (synthetic corpus of
          10,000 docs, 120,000 chunks)
        </p>
      </section>

      <section id="safety" className={`paper ${s.band}`} aria-labelledby="safety-title">
        <div className={s.bandInner}>
          <div className={s.sectionHead}>
            <h2 id="safety-title" className={`display ${s.h2}`}>
              Safe to leave <em className={s.ink}>running</em>
            </h2>
            <p className={s.sectionLede}>
              KODA works while nobody is watching, so its limits live in code, not in prompts. A model can say whatever
              it likes; the code decides what actually happens.
            </p>
          </div>
          <ul className={s.safetyGrid}>
            {SAFETY.map((item) => (
              <li key={item.title} className={s.safetyItem}>
                <span className={s.safetyDot} aria-hidden="true" />
                <h3 className={s.h3}>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
