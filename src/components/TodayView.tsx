"use client";

import { useEffect, useState } from "react";
import type { VaultNote } from "@/lib/types";
import { ApiError, getJson, isAbort, useResource } from "./api";
import type { VaultIndex } from "./api";
import { useKoda } from "./KodaContext";
import Markdown from "./Markdown";
import Deadlines from "./TodayDeadlines";
import AssignmentsCard from "./AssignmentsCard";
import Schedules from "./TodaySchedules";
import RunWatchButton from "./RunWatchButton";
import HarnessLine from "./HarnessLine";
import TimeSavedLine from "./TimeSavedLine";
import AutomationCard from "./AutomationCard";
import { formatDate } from "./format";
import DailyBrief from "./notebook/DailyBrief";
import styles from "./Today.module.css";

type BriefState =
  | { kind: "loading" }
  | { kind: "brief"; note: VaultNote }
  | { kind: "none" }
  | { kind: "error"; message: string };

function useReadingBrief(): BriefState {
  const [state, setState] = useState<BriefState>({ kind: "loading" });
  useEffect(() => {
    const ctrl = new AbortController();
    getJson<VaultNote>("/api/vault/reading-brief", ctrl.signal)
      .then((note) => setState({ kind: "brief", note }))
      .catch((e: unknown) => {
        if (isAbort(e)) return;
        if (e instanceof ApiError && e.status === 404) setState({ kind: "none" });
        else setState({ kind: "error", message: e instanceof Error ? e.message : "Failed to load brief" });
      });
    return () => ctrl.abort();
  }, []);
  return state;
}

function LatestNotes({ vault }: { vault: VaultIndex | null }) {
  const { setTab } = useKoda();
  const notes = [...(vault?.notes ?? [])].sort((a, b) => b.filedAt.localeCompare(a.filedAt)).slice(0, 5);
  if (notes.length === 0) {
    return <p className="empty">No brief yet. Run a watch to file today&apos;s papers.</p>;
  }
  return (
    <ol className={styles.latest}>
      {notes.map((n) => (
        <li key={n.slug}>
          <button type="button" className={styles.latestItem} onClick={() => setTab("library")}>
            <span className={`serif ${styles.latestTitle}`}>{n.title}</span>
            <span className={styles.latestSummary}>{n.summary}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export default function TodayView() {
  const brief = useReadingBrief();
  const vault = useResource<VaultIndex>("/api/vault");
  const { openStudio } = useKoda();
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <>
    <div className={styles.dailySlot}>
      <DailyBrief />
    </div>
    <div className={styles.layout}>
      <article className={styles.brief} aria-labelledby="brief-title">
        <div className={styles.briefHead}>
          <span className="label">{today}</span>
          <h1 id="brief-title" className={`serif ${styles.title}`}>
            {brief.kind === "brief" ? brief.note.title : "Reading brief"}
          </h1>
          {brief.kind === "brief" && (
            <div className={styles.briefMeta}>
              <span>Filed {formatDate(brief.note.filedAt)}</span>
              {brief.note.links.length > 0 && <span>{brief.note.links.length} papers linked</span>}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => openStudio(brief.note.links)}>
                Ask about this brief
              </button>
            </div>
          )}
        </div>
        {brief.kind === "loading" && (
          <div className={styles.briefSkeleton} aria-busy="true">
            <div className="skeleton" style={{ height: 18, width: "80%" }} />
            <div className="skeleton" style={{ height: 18, width: "92%" }} />
            <div className="skeleton" style={{ height: 18, width: "64%" }} />
          </div>
        )}
        {brief.kind === "brief" && <Markdown text={brief.note.body || brief.note.summary} />}
        {brief.kind === "error" && <p className="error-line">{brief.message}</p>}
        {(brief.kind === "none" || brief.kind === "error") && (
          <>
            <h2 className={`label ${styles.subhead}`}>Latest filed</h2>
            {vault.isLoading ? <div className="skeleton" style={{ height: 120 }} /> : <LatestNotes vault={vault.data} />}
          </>
        )}
      </article>

      <aside className={styles.side}>
        <section className={`panel ${styles.card}`} aria-labelledby="watch-title">
          <div className={styles.cardHead}>
            <h2 id="watch-title" className={styles.cardTitle}>Watch</h2>
            <span className="mono muted">{vault.data ? `${vault.data.notes.length} in vault` : ""}</span>
          </div>
          <RunWatchButton />
          <HarnessLine />
          <TimeSavedLine />
        </section>
        <AssignmentsCard />
        <Deadlines deadlines={vault.data?.deadlines ?? []} isLoading={vault.isLoading} error={vault.error} />
        <AutomationCard />
        <Schedules />
      </aside>
    </div>
    </>
  );
}
