import { useEffect, useRef, useState } from "react";
import type { TraceEvent } from "@/lib/types";

export type MonitorState = "connecting" | "live" | "offline";

const MAX_EVENTS = 400;
const RECONNECT_MS = 5000;

function isTraceEvent(v: unknown): v is TraceEvent {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return typeof o.runId === "string" && typeof o.kind === "string" && typeof o.message === "string";
}

/** Subscribes to the SSE monitor feed; retries if the endpoint is missing or drops. */
export function useMonitor(onEvent?: (e: TraceEvent) => void): {
  events: TraceEvent[];
  state: MonitorState;
} {
  const [events, setEvents] = useState<TraceEvent[]>([]);
  const [state, setState] = useState<MonitorState>("connecting");
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    let source: EventSource | null = null;
    let retry: number | undefined;
    let disposed = false;

    const connect = () => {
      if (disposed) return;
      source = new EventSource("/api/monitor");
      source.onopen = () => setState("live");
      source.onmessage = (msg: MessageEvent<string>) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(msg.data);
        } catch {
          return;
        }
        if (!isTraceEvent(parsed)) return;
        const ev = parsed;
        setEvents((prev) => {
          if (prev.some((p) => p.runId === ev.runId && p.seq === ev.seq)) return prev;
          const next = [...prev, ev];
          return next.length > MAX_EVENTS ? next.slice(next.length - MAX_EVENTS) : next;
        });
        onEventRef.current?.(ev);
      };
      source.onerror = () => {
        if (source?.readyState === EventSource.CLOSED) {
          setState("offline");
          source.close();
          retry = window.setTimeout(connect, RECONNECT_MS);
        } else {
          setState("connecting");
        }
      };
    };

    connect();
    return () => {
      disposed = true;
      window.clearTimeout(retry);
      source?.close();
    };
  }, []);

  return { events, state };
}
