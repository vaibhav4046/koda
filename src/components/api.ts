import type { Harness } from "@/lib/context/harness";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AuditEntry,
  Deadline,
  ExploreResponse,
  NoteCard,
  Schedule,
} from "@/lib/types";

/** Thrown for any non-2xx response; `status` lets callers special-case 404/501. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

async function readError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: unknown; message?: unknown };
    if (typeof data.error === "string") return data.error;
    if (typeof data.message === "string") return data.message;
  } catch {
    /* body was not JSON */
  }
  return res.status === 404 ? "Endpoint not available yet" : `${res.status} ${res.statusText}`;
}

export async function request(path: string, opts: RequestOptions = {}): Promise<Response> {
  const hasBody = opts.body !== undefined;
  const res = await fetch(path, {
    method: opts.method ?? (hasBody ? "POST" : "GET"),
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
    cache: "no-store",
  });
  if (!res.ok) throw new ApiError(res.status, await readError(res));
  return res;
}

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await request(path, { signal });
  return (await res.json()) as T;
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await request(path, { body });
  return (await res.json()) as T;
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return "Unexpected error";
}

export function isAbort(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

/* ---------- response shapes for endpoints not covered by lib/types ---------- */

export interface VaultIndex {
  notes: NoteCard[];
  deadlines: Deadline[];
  graph: { source: string; target: string }[];
}

export interface FeedbackResponse {
  ok: boolean;
  filed?: string;
  explore: ExploreResponse;
}

export interface RunResponse {
  runId: string;
}

export interface AuditResponse {
  entries: AuditEntry[];
  verify: { valid: boolean; count: number; brokenAt?: number | string };
}

export interface EvalCase {
  name: string;
  passed: boolean;
  detail: string;
}

export interface EvalsResponse {
  cases: EvalCase[];
  passed: number;
  total: number;
}

export interface ScheduleResponse {
  schedule?: Schedule;
  clarify?: string;
}

/* ---------- hook ---------- */

export interface Resource<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
  reload: () => void;
  setData: (next: T) => void;
}

/** GET a JSON resource on mount (and on `reload`), with abort on unmount. */
export function useResource<T>(path: string | null, pollMs?: number): Resource<T> {
  const [data, setDataState] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(path !== null);
  const [nonce, setNonce] = useState(0);
  const hasData = useRef(false);

  useEffect(() => {
    if (path === null) return;
    const ctrl = new AbortController();
    if (!hasData.current) setLoading(true);
    getJson<T>(path, ctrl.signal)
      .then((d) => {
        hasData.current = true;
        setDataState(d);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!isAbort(e)) setError(errorMessage(e));
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });
    return () => ctrl.abort();
  }, [path, nonce]);

  useEffect(() => {
    if (!pollMs || path === null) return;
    const id = window.setInterval(() => setNonce((n) => n + 1), pollMs);
    return () => window.clearInterval(id);
  }, [pollMs, path]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback((next: T) => {
    hasData.current = true;
    setDataState(next);
  }, []);

  return { data, error, isLoading, reload, setData };
}

/** GET /api/harness — KODA's personal harness learned from feedback. */
export interface HarnessResponse {
  harness: Harness | null;
}
