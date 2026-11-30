"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { useResource } from "./api";
import { useKoda } from "./KodaContext";
import Onboarding from "./Onboarding";
import { OPEN_SETUP_EVENT, automationSavedMessage } from "./onboardingTypes";
import type { SettingsResponse } from "./onboardingTypes";
import type { Tab } from "./KodaContext";
import Icon from "./Icon";
import { MOBILE_TABS } from "./tabs";
import TopBar from "./TopBar";
import ActivityStrip from "./ActivityStrip";
import TodayView from "./TodayView";
import ExploreView from "./ExploreView";
import CollectionsView from "./CollectionsView";
import HomeView from "./notebook/HomeView";
import Workspace from "./notebook/Workspace";
import AgentView from "./AgentView";
import GrainRing from "./GrainRing";
import GrainBackdrop from "./GrainBackdrop";
import ProofCapsule from "./ProofCapsule";
import styles from "./AppShell.module.css";

const CallModal = dynamic(() => import("./CallModal"), { ssr: false });

function ActiveView({ tab }: { tab: Tab }) {
  const { notebook } = useKoda();
  switch (tab) {
    case "home":
      return <HomeView mode="all" />;
    case "notebooks":
      return <HomeView mode="mine" />;
    case "notebook":
      return notebook ? <Workspace key={notebook.id ?? `${notebook.title}:${notebook.slugs.join(",")}`} notebook={notebook} /> : <HomeView mode="all" />;
    case "today":
      return <TodayView />;
    case "explore":
      return <ExploreView />;
    case "library":
      return <CollectionsView />;
    case "agent":
      return <AgentView />;
  }
}

/** Today opening: display title, real last-run proof, and the grain ring clipped by the right edge. */
function TodayOpening() {
  const run = useKoda().status?.lastRun;
  return (
    <div className={styles.opening}>
      <GrainRing className={styles.ring} />
      <p className={`display display-hero ${styles.openingTitle}`} aria-hidden="true">
        Today
      </p>
      {run && run.status !== "running" && (
        <ul className="proof-row" aria-label="Last run">
          <ProofCapsule value={String(run.filed.length)} label="Papers filed" isLead />
          <ProofCapsule value={String(run.blocked)} label="Actions blocked" />
        </ul>
      )}
    </div>
  );
}

/** First boot: the 3-step setup opens over whichever tab loads, until the user chooses (or says "Not now" for this visit). */
function FirstRunSetup() {
  const { refreshStatus, toast } = useKoda();
  const res = useResource<SettingsResponse>("/api/settings");
  const [isDismissed, setDismissed] = useState(false);
  const [isForced, setForced] = useState(false);
  const { reload } = res;
  // Stable: Onboarding re-focuses its dialog whenever onDismiss changes.
  const close = useCallback(() => {
    setDismissed(true);
    setForced(false);
  }, []);

  useEffect(() => {
    const open = () => {
      reload();
      setDismissed(false);
      setForced(true);
    };
    window.addEventListener(OPEN_SETUP_EVENT, open);
    return () => window.removeEventListener(OPEN_SETUP_EVENT, open);
  }, [reload]);

  const s = res.data?.settings;
  const isPending = !s?.automation || Boolean(s.setupPending);
  if (!res.data || isDismissed || !(isPending || isForced)) return null;
  return (
    <Onboarding
      initial={res.data}
      onDone={(settings) => {
        if (res.data) res.setData({ ...res.data, settings });
        close();
        refreshStatus();
        toast(automationSavedMessage(settings.automation));
      }}
      onDismiss={close}
    />
  );
}

export default function AppShell() {
  const { tab, setTab, killed, isCallOpen, setCallOpen } = useKoda();
  const isChapter = tab === "agent";

  return (
    <div className={styles.shell} data-killed={killed ? "true" : undefined} data-tab={tab}>
      {isChapter && <GrainBackdrop />}
      <TopBar />
      <ActivityStrip />
      {killed && (
        <div className={styles.killBanner} role="alert">
          <Icon name="lock" size={14} />
          <span>Kill switch engaged</span>
          <span className={styles.killSub}>All agent actions are halted until resumed.</span>
        </div>
      )}
      <main className={styles.main} id="main">
        {tab === "today" && <TodayOpening />}
        <ActiveView tab={tab} />
      </main>
      <nav className={styles.tabbar} aria-label="Sections">
        {MOBILE_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={styles.tabbarItem}
            aria-current={tab === t.id ? "page" : undefined}
            onClick={() => setTab(t.id)}
          >
            <Icon name={t.icon} size={20} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
      {isCallOpen && <CallModal onClose={() => setCallOpen(false)} />}
      <FirstRunSetup />
    </div>
  );
}
