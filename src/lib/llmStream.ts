/** Token streaming for the voice path: Groq `stream: true` (OpenAI-compatible SSE). Callers fall back to llm.complete(). */
import { activeProvider } from "./llm";
import type { ChatMessage, LlmOptions } from "./llm";

const TIMEOUT_MS = 20_000;

interface StreamChunk { choices?: { delta?: { content?: string | null } }[] }

/** True when the first provider is Groq (respects sandboxes / KODA_LLM_DISABLED via activeProvider). */
export const canStream = (): boolean => activeProvider() === "groq" && Boolean(process.env.GROQ_API_KEY);

/** Yields content deltas. Throws on HTTP errors so the caller can fall back before anything was emitted. */
export async function* streamGroq(messages: ChatMessage[], opts: LlmOptions = {}): AsyncGenerator<string> {
  const model = opts.quality === "quality" ? (process.env.GROQ_MODEL ?? "openai/gpt-oss-120b") : (process.env.GROQ_FAST_MODEL ?? "openai/gpt-oss-20b");
  const signals = [AbortSignal.timeout(TIMEOUT_MS), ...(opts.signal ? [opts.signal] : [])];
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.GROQ_API_KEY ?? ""}` },
    signal: AbortSignal.any(signals),
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      max_tokens: opts.maxTokens ?? 300,
      temperature: opts.temperature ?? 0.5,
      ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {}),
    }),
  });
  if (!res.ok || !res.body) throw new Error(`groq stream ${res.status}`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buf += value;
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data) continue;
      if (data === "[DONE]") return;
      const text = (JSON.parse(data) as StreamChunk).choices?.[0]?.delta?.content;
      if (text) yield text;
    }
  }
}
