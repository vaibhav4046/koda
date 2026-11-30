"use client";

import { useState } from "react";
import { useResource } from "./api";
import ConsentPanel from "./ConsentPanel";
import ImportHistory from "./ImportHistory";
import { useKoda } from "./KodaContext";
import Onboarding from "./Onboarding";
import { formatTime } from "./onboardingTypes";
import type { Settings, SettingsResponse } from "./onboardingTypes";
import styles from "./Today.module.css";

const timeOf = (iso: string): string => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

function sweepLine(startedAt: string, filed: number): string {
  const d = new Date(startedAt);
  const isToday = d.toDateString() === new Date().toDateString();
  const day = isToday ? "" : `${d.toLocaleDateString([], { day: "numeric", month: "short" })} `;
  return `Last sweep: ${day}${timeOf(startedAt)} · ${filed} new`;
}

/** Today card: how the library stays fresh (automatic or manual), the last sweep, and the first-run onboarding. */
export default function AutomationCard() {
  const { status, refreshStatus, toast } = useKoda();
  const res = useResource<SettingsResponse>("/api/settings");
  const [isOpen, setOpen] = useState(false);
  const [isDismissed, setDismissed] = useState(false);
  const [isImporting, setImporting] = useState(false);
  const [isConsentOpen, setConsentOpen] = useState(false);
  const [isRerun, setRerun] = useState(false);
  const automation = res.data?.settings.automation;
  // First run: ask once, until the user chooses (or says "Not now" for this visit).
  const isSetupPending = Boolean(res.data?.settings.setupPending) || isRerun;
  const showOnboarding = Boolean(res.data) && (isOpen || ((!automation || isSetupPending) && !isDismissed));
  const lastRun = status?.lastRun;

  const done = (settings: Settings) => {
    if (res.data) res.setData({ ...res.data, settings });
    setOpen(false);
    setRerun(false);
    refreshStatus();
    const a = settings.automation;
    toast(a?.mode === "auto" ? `Library will update every day at ${formatTime(a.hour, a.minute)}` : "Manual mode: KODA runs only when you press Run");
  };

  const modeLine = automation
    ? automation.mode === "auto"
      ? `Automation: daily ${formatTime(automation.hour, automation.minute)}`
      : "Automation: off (manual)"
    : "Automation: not set";

  return (
    <section className={`panel ${styles.card}`} aria-labelledby="automation-title">
      <div className={styles.cardHead}>
        <h2 id="automation-title" className={styles.cardTitle}>Library updates</h2>
        {automation?.mode === "auto" && <span className="dot dot-live" title="daily sweep on" />}
      </div>
      <p className={styles.autoLine}>
        <span>{modeLine}</span>
        <span aria-hidden="true"> · </span>
        <button type="button" className={styles.linkBtn} onClick={() => setOpen(true)} disabled={!res.data}>
          change
        </button>
      </p>
      {lastRun && <p className="mono muted">{sweepLine(lastRun.startedAt, lastRun.filed.length)}</p>}
      {res.data?.settings.topics && res.data.settings.topics.length > 0 && (
        <p className="muted">Watching {res.data.settings.topics.slice(0, 4).join(", ")}</p>
      )}
      {res.error && <p className="error-line">{res.error}</p>}
      {isImporting ? (
        <ImportHistory onClose={() => setImporting(false)} />
      ) : (
        <p className={styles.autoLine}>
          <button type="button" className={styles.linkBtn} onClick={() => setImporting(true)}>
            Teach KODA your taste
          </button>
          <span className="muted"> · YouTube history, Scholar/Zotero exports, a Drive folder · </span>
          <button type="button" className={styles.linkBtn} onClick={() => setConsentOpen((v) => !v)} aria-expanded={isConsentOpen}>
            Privacy &amp; consent
          </button>
        </p>
      )}
      {isConsentOpen && (
        <ConsentPanel
          onClose={() => setConsentOpen(false)}
          onChangeAutomation={() => setOpen(true)}
          onRerunSetup={() => {
            setDismissed(false);
            setRerun(true);
          }}
        />
      )}
      {showOnboarding && res.data && (
        <Onboarding
          initial={res.data}
          onDone={done}
          onDismiss={() => {
            setOpen(false);
            setDismissed(true);
          }}
        />
      )}
    </section>
  );
}
