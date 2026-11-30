/** fetch with per-attempt timeout, exponential-backoff retries and caller abort. */

export const USER_AGENT = "KODA-research-agent/0.1 (hackathon demo)";

export interface RetryInfo {
  url: string;
  attempt: number;
  status?: number;
  error?: string;
  delayMs: number;
}

export interface FetchOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
  /** POST JSON APIs (Keenable). Defaults to GET with no body. */
  method?: "GET" | "POST";
  body?: string;
  onRetry?: (info: RetryInfo) => void;
}

const BASE_DELAY_MS = 500;

function isRetryable(status: number): boolean {
  return status === 429 || status >= 500;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new Error("aborted"));
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new Error("aborted"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function fetchWithRetry(url: string, opts: FetchOptions = {}): Promise<Response> {
  const { signal, timeoutMs = 10_000, retries = 2, headers, onRetry, method = "GET", body } = opts;
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (signal?.aborted) throw signal.reason ?? new Error("aborted");
    const attemptSignal = signal
      ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)])
      : AbortSignal.timeout(timeoutMs);
    let status: number | undefined;
    try {
      const res = await fetch(url, {
        method,
        body,
        signal: attemptSignal,
        headers: { "User-Agent": USER_AGENT, ...headers },
      });
      if (res.ok) return res;
      status = res.status;
      lastError = new Error(`HTTP ${res.status} for ${url}`);
      if (!isRetryable(res.status)) throw lastError;
    } catch (err) {
      if (signal?.aborted) throw signal.reason ?? err;
      if (status !== undefined && !isRetryable(status)) throw err;
      lastError = err;
    }
    if (attempt === retries) break;
    const delayMs = BASE_DELAY_MS * 2 ** attempt;
    onRetry?.({
      url,
      attempt: attempt + 1,
      status,
      error: lastError instanceof Error ? lastError.message : String(lastError),
      delayMs,
    });
    await sleep(delayMs, signal);
  }
  throw lastError instanceof Error ? lastError : new Error(`fetch failed: ${url}`);
}
