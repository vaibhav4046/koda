/** Chat completion router: Groq -> OpenRouter -> Ollama -> null (callers fall back to extractive "sandbox"). */
import type { LlmProvider } from "./types";
import { currentSandbox } from "./fsio";

export interface ChatMessage { role: "system" | "user" | "assistant"; content: string }
export interface LlmResult {
  text: string; provider: LlmProvider; tokens: number; latencyMs: number;
  /** Prompt tokens the provider served from its prefix (KV) cache; only set when the provider reports it. */
  cachedTokens?: number;
}
export interface LlmOptions { quality?: "quality" | "fast"; signal?: AbortSignal; maxTokens?: number; temperature?: number; json?: boolean }

interface Endpoint { provider: LlmProvider; url: string; key?: string; model: string }

const TIMEOUT_MS = 20_000;
const BACKOFF_MS = 800;

function endpoints(quality: "quality" | "fast"): Endpoint[] {
  if (process.env.KODA_LLM_DISABLED === "1" || currentSandbox()?.llmDisabled) return [];
  const list: Endpoint[] = [];
  if (process.env.GROQ_API_KEY) {
    list.push({
      provider: "groq",
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: process.env.GROQ_API_KEY,
      // Groq retired the Llama 3.x ids this project started with; override via env if the catalogue changes again.
      model: quality === "quality" ? (process.env.GROQ_MODEL ?? "openai/gpt-oss-120b") : (process.env.GROQ_FAST_MODEL ?? "openai/gpt-oss-20b"),
    });
  }
  if (process.env.OPENROUTER_API_KEY) {
    list.push({
      provider: "openrouter",
      url: "https://openrouter.ai/api/v1/chat/completions",
      key: process.env.OPENROUTER_API_KEY,
      model: "meta-llama/llama-3.3-70b-instruct:free",
    });
  }
  if (process.env.OLLAMA_BASE_URL) {
    list.push({
      provider: "ollama",
      url: `${process.env.OLLAMA_BASE_URL.replace(/\/$/, "")}/chat/completions`,
      model: process.env.OLLAMA_MODEL ?? "llama3.2",
    });
  }
  return list;
}

export function activeProvider(): LlmProvider {
  return endpoints("quality")[0]?.provider ?? "sandbox";
}

interface CompletionBody {
  choices?: { message?: { content?: string } }[];
  usage?: { total_tokens?: number; prompt_tokens_details?: { cached_tokens?: number } };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const retryable = (status: number) => status === 429 || status >= 500;

async function callOnce(ep: Endpoint, messages: ChatMessage[], opts: LlmOptions): Promise<Response> {
  const signals = [AbortSignal.timeout(TIMEOUT_MS)];
  if (opts.signal) signals.push(opts.signal);
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (ep.key) headers.authorization = `Bearer ${ep.key}`;
  return fetch(ep.url, {
    method: "POST",
    headers,
    signal: AbortSignal.any(signals),
    body: JSON.stringify({
      model: ep.model,
      messages,
      max_tokens: opts.maxTokens ?? 700,
      temperature: opts.temperature ?? 0.2,
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
      ...(ep.model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
    }),
  });
}

async function tryEndpoint(ep: Endpoint, messages: ChatMessage[], opts: LlmOptions): Promise<LlmResult | null> {
  const started = Date.now();
  for (let attempt = 0; attempt < 2; attempt++) {
    if (opts.signal?.aborted) throw opts.signal.reason ?? new Error("aborted");
    try {
      const res = await callOnce(ep, messages, opts);
      if (res.ok) {
        const body = (await res.json()) as CompletionBody;
        const text = body.choices?.[0]?.message?.content?.trim();
        if (!text) return null;
        const tokens = body.usage?.total_tokens ?? Math.ceil(JSON.stringify(messages).length / 4 + text.length / 4);
        const cached = body.usage?.prompt_tokens_details?.cached_tokens;
        return { text, provider: ep.provider, tokens, latencyMs: Date.now() - started, ...(typeof cached === "number" ? { cachedTokens: cached } : {}) };
      }
      if (!retryable(res.status)) return null;
    } catch (err) {
      if (opts.signal?.aborted) throw err;
    }
    await sleep(BACKOFF_MS * (attempt + 1));
  }
  return null;
}

/**
 * Returns null when every provider is unavailable; abort errors propagate.
 * Prefix-cache friendly: messages are sent verbatim in caller order. Callers put the static system prompt
 * (+ harness guidance) first and the variable CONTEXT/QUESTION last, so the provider can reuse the prefix.
 */
export async function complete(messages: ChatMessage[], opts: LlmOptions = {}): Promise<LlmResult | null> {
  for (const ep of endpoints(opts.quality ?? "quality")) {
    const result = await tryEndpoint(ep, messages, opts);
    if (result) return result;
  }
  return null;
}
