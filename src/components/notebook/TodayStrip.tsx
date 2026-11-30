"use client";

import { useState } from "react";
import type { Deadline } from "@/lib/types";
import ConsentPanel from "../ConsentPanel";
import { useKoda } from "../KodaContext";
import { OPEN_SETUP_EVENT } from "../onboardingTypes";
import styles from "./Home.module.css";

const DAY_MS = 86_400_000;

export const clock = (iso: string): string => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** The Today brief, folded into one line at the top of Home, with a link to the full brief. */
/** `deadlines` is undefined while the vault loads; with no status yet, render a placeholder, never "0 new papers". */
export default function TodayStrip({ deadlines }: { deadlines: Deadline[] | undefined }) {
  const { status, setTab } = useKoda();
  const [isConsentOpen, setConsentOpen] = useState(false);
  const openSetup = () => window.dispatchEvent(new Event(OPEN_SETUP_EVENT));
  const run = status?.lastRun;
  const now = Date.now();
  const next = (deadlines ?? []).map((d) => Date.parse(d.due)).filter((t) => t >= now - DAY_MS).sort((a, b) => a - b)[0];
  const days = next === undefined ? null : Math.max(0, Math.ceil((next - now) / DAY_MS));
  const filed = run?.filed.length ?? 0;

  const parts = [
    `${filed} new paper${filed === 1 ? "" : "s"}`,
    days === null ? "no deadlines ahead" : `next deadline ${days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}`,
    run ? `last sweep ${clock(run.startedAt)}${run.status === "running" ? " (running)" : ""}` : "no sweep yet",
  ];

  return (
    <>
      <div className={styles.strip}>
        <span className={`dot ${run?.status === "running" ? "dot-live" : ""}`} aria-hidden="true" />
        <p>
          <strong>This morning:</strong>{" "}
          {status && deadlines ? parts.join(" · ") : <span className="skeleton" style={{ display: "inline-block", width: "18em", height: "1em", verticalAlign: "middle" }} aria-label="Loading" />}
        </p>
        <button type="button" className={styles.stripLink} onClick={() => setTab("today")}>
          Full brief
        </button>
        <button type="button" className={styles.stripLink} onClick={() => setConsentOpen((v) => !v)} aria-expanded={isConsentOpen}>
          Privacy
        </button>
      </div>
      {isConsentOpen && <ConsentPanel onClose={() => setConsentOpen(false)} onChangeAutomation={openSetup} onRerunSetup={openSetup} />}
    </>
  );
}
