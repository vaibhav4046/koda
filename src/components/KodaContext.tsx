"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { CallOrigin } from "@/lib/greeting";
import type { SystemStatus, TraceEvent } from "@/lib/types";
import { errorMessage, getJson, postJson } from "./api";
import { useMonitor } from "./useMonitor";
import type { MonitorState } from "./useMonitor";
import styles from "./Toasts.module.css";

export type Tab = "home" | "notebooks" | "explore" | "library" | "agent" | "today" | "notebook";

/** What the notebook workspace shows: a saved notebook (id) or an unsaved scope (compiled by KODA, or a scratch scope). */
export interface OpenNotebook {
  id?: string;
  title: string;
  emoji: string;
  slugs: string[];
  watchTopic?: string;
}
export type ToastTone = "info" | "danger";

export type { CallOrigin };
export interface OpenCallOptions {
  focusSlugs?: string[];
  origin?: CallOrigin;
}
/** The papers the open call is about (grounds every voice answer) and where it was opened from. */
export interface CallFocus {
  slugs: string[];
  origin?: CallOrigin;
}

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
  notebook: OpenNotebook | null;
  openNotebook: (nb: OpenNotebook) => void;
  toast: (text: string, tone?: ToastTone) => void;
  isCallOpen: boolean;
  /** Plain call (no focus). Closing via setCallOpen(false) also clears any focus. */
  setCallOpen: (open: boolean) => void;
  /** Opens the call about specific papers; the greeting and every answer use them. */
  openCall: (opts?: OpenCallOptions) => void;
  callFocus: CallFocus | null;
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
  const [tab, setTab] = useState<Tab>("home");
  const [notebook, setNotebook] = useState<OpenNotebook | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [callFocus, setCallFocus] = useState<CallFocus | null>(null);
  const toastId = useRef(0);

  const statusInFlight = useRef(false);
  // One status request at a time: when the server is slow, interval ticks must not pile up and starve the browser's connections.
  const refreshStatus = useCallback(() => {
    if (statusInFlight.current) return;
    statusInFlight.current = true;
    getJson<SystemStatus>("/api/status")
      .then((s) => {
        setStatus(s);
        setStatusError(null);
      })
      .catch((e: unknown) => setStatusError(errorMessage(e)))
      .finally(() => {
        statusInFlight.current = false;
      });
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
          confirm: engage ? undefined : "RESUME",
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

  const openNotebook = useCallback((nb: OpenNotebook) => {
    setNotebook(nb);
    setTab("notebook");
  }, []);

  // "Open in Studio" / "Ask about this" from other views: a scratch notebook scoped to those notes.
  const openStudio = useCallback(
    (slugs: string[]) => openNotebook({ title: "Scratch notebook", emoji: "📝", slugs }),
    [openNotebook],
  );
  const setCallOpen = useCallback((open: boolean) => {
    setCallFocus(null);
    setIsCallOpen(open);
  }, []);
  const openCall = useCallback((opts?: OpenCallOptions) => {
    const slugs = opts?.focusSlugs ?? [];
    setCallFocus(slugs.length || opts?.origin ? { slugs, origin: opts?.origin } : null);
    setIsCallOpen(true);
  }, []);

  const studioSlugs = useMemo(() => notebook?.slugs ?? [], [notebook]);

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
      notebook,
      openNotebook,
      toast,
      isCallOpen,
      setCallOpen,
      openCall,
      callFocus,
    }),
    [status, statusError, refreshStatus, isKillPending, setKill, events, monitorState, tab, studioSlugs, openStudio, notebook, openNotebook, toast, isCallOpen, setCallOpen, openCall, callFocus],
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
