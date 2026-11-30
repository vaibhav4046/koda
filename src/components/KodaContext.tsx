"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { SystemStatus, TraceEvent } from "@/lib/types";
import { errorMessage, getJson, postJson } from "./api";
import { useMonitor } from "./useMonitor";
import type { MonitorState } from "./useMonitor";
import styles from "./Toasts.module.css";

export type Tab = "today" | "explore" | "library" | "studio" | "agent";
export type ToastTone = "info" | "danger";

interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

interface KodaContextValue {
  status: SystemStatus | null;
  statusError: string | null;
  refreshStatus: () => void;
  killed: boolean;
  isKillPending: boolean;
  setKill: (engage: boolean) => Promise<void>;
  events: TraceEvent[];
  monitorState: MonitorState;
  tab: Tab;
  setTab: (t: Tab) => void;
  studioSlugs: string[];
  openStudio: (slugs: string[]) => void;
  toast: (text: string, tone?: ToastTone) => void;
  isCallOpen: boolean;
  setCallOpen: (open: boolean) => void;
}

const KodaContext = createContext<KodaContextValue | null>(null);

const STATUS_POLL_MS = 6000;
const TOAST_MS = 3800;

export function useKoda(): KodaContextValue {
  const ctx = useContext(KodaContext);
  if (!ctx) throw new Error("useKoda must be used inside KodaProvider");
  return ctx;
}

export function KodaProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [isKillPending, setKillPending] = useState(false);
  const [tab, setTab] = useState<Tab>("today");
  const [studioSlugs, setStudioSlugs] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isCallOpen, setCallOpen] = useState(false);
  const toastId = useRef(0);

  const refreshStatus = useCallback(() => {
    getJson<SystemStatus>("/api/status")
      .then((s) => {
        setStatus(s);
        setStatusError(null);
      })
      .catch((e: unknown) => setStatusError(errorMessage(e)));
  }, []);

  useEffect(() => {
    refreshStatus();
    const id = window.setInterval(refreshStatus, STATUS_POLL_MS);
    return () => window.clearInterval(id);
  }, [refreshStatus]);

  const toast = useCallback((text: string, tone: ToastTone = "info") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), TOAST_MS);
  }, []);

  const onEvent = useCallback(
    (e: TraceEvent) => {
      if (e.kind === "run_end" || e.kind === "kill") refreshStatus();
    },
    [refreshStatus],
  );
  const { events, state: monitorState } = useMonitor(onEvent);

  const setKill = useCallback(
    async (engage: boolean) => {
      setKillPending(true);
      try {
        await postJson<unknown>("/api/kill", {
          action: engage ? "engage" : "reset",
          reason: engage ? "operator kill switch (UI)" : undefined,
        });
        setStatus((s) => (s ? { ...s, killed: engage } : s));
        toast(engage ? "Kill switch engaged. All agent actions halted." : "Agent resumed.", engage ? "danger" : "info");
        refreshStatus();
      } catch (e: unknown) {
        toast(`Kill switch request failed: ${errorMessage(e)}`, "danger");
      } finally {
        setKillPending(false);
      }
    },
    [refreshStatus, toast],
  );

  const openStudio = useCallback((slugs: string[]) => {
    setStudioSlugs(slugs);
    setTab("studio");
  }, []);

  const value = useMemo<KodaContextValue>(
    () => ({
      status,
      statusError,
      refreshStatus,
      killed: status?.killed ?? false,
      isKillPending,
      setKill,
      events,
      monitorState,
      tab,
      setTab,
      studioSlugs,
      openStudio,
      toast,
      isCallOpen,
      setCallOpen,
    }),
    [status, statusError, refreshStatus, isKillPending, setKill, events, monitorState, tab, studioSlugs, openStudio, toast, isCallOpen],
  );

  return (
    <KodaContext.Provider value={value}>
      {children}
      <div className={styles.stack} role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`${styles.toast} ${t.tone === "danger" ? styles.danger : ""}`}>
            {t.text}
          </div>
        ))}
      </div>
    </KodaContext.Provider>
  );
}
