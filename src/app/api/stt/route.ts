/**
 * POST /api/stt (multipart: audio=<webm/opus blob>) -> {text}. Groq Whisper (whisper-large-v3-turbo, language auto) with a
 * prompt of the vault's topic tags and recent paper short titles, so technical terms come out spelled right.
 * 501 without GROQ_API_KEY or in browser-voice-only mode (the client keeps the browser transcript); 413 over the size cap; 429 rate-limited.
 */
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { loadSettings } from "@/lib/settings";
import { listNotes } from "@/lib/vault/obsidian";
import { shortTitle } from "@/lib/voice";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 1_000_000; // ~2 min of opus; an utterance is far smaller
const PER_MINUTE = 20; // Groq free tier: 20 audio requests/min
const TIMEOUT_MS = 8_000;
const PROMPT_CHARS = 600; // Whisper reads at most ~224 prompt tokens
const VOCAB_TTL_MS = 60_000;

const store = globalThis as typeof globalThis & { __kodaStt?: number[]; __kodaSttVocab?: { at: number; text: string } };

function allow(): boolean {
  const now = Date.now();
  const recent = (store.__kodaStt ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= PER_MINUTE) return false;
  store.__kodaStt = [...recent, now];
  return true;
}

function vocabulary(): string {
  const hit = store.__kodaSttVocab;
  if (hit && Date.now() - hit.at < VOCAB_TTL_MS) return hit.text;
  const notes = [...listNotes()].sort((a, b) => b.filedAt.localeCompare(a.filedAt));
  const tags = [...new Set(notes.flatMap((n) => n.tags))].slice(0, 30);
  const titles = notes.slice(0, 15).map((n) => shortTitle(n.title));
  const text = `A student asks about research papers: ${titles.join(", ")}. Topics: ${tags.join(", ")}.`.slice(0, PROMPT_CHARS);
  store.__kodaSttVocab = { at: Date.now(), text };
  return text;
}

export async function POST(req: Request): Promise<NextResponse> {
  const key = process.env.GROQ_API_KEY;
  if (!key || loadSettings().browserVoiceOnly) return jsonError(501, "server transcription not available");
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES + 10_000) return jsonError(413, "audio too large");
  let audio: FormDataEntryValue | null;
  try {
    audio = (await req.formData()).get("audio");
  } catch {
    return jsonError(400, "body must be multipart form data");
  }
  if (!(audio instanceof Blob) || audio.size === 0) return jsonError(400, "audio: file required");
  if (audio.size > MAX_BYTES) return jsonError(413, "audio too large");
  if (!/^audio\/|^video\/webm/.test(audio.type)) return jsonError(415, "audio: unsupported type");
  if (!allow()) return jsonError(429, "transcription rate limit");

  const form = new FormData();
  form.append("file", audio, audio.type.includes("mp4") ? "utterance.m4a" : "utterance.webm");
  form.append("model", "whisper-large-v3-turbo");
  form.append("response_format", "json");
  form.append("temperature", "0");
  form.append("prompt", vocabulary());
  try {
    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.any([AbortSignal.timeout(TIMEOUT_MS), req.signal]),
    });
    if (!res.ok) return jsonError(res.status === 429 ? 429 : 502, `transcription failed (${res.status})`);
    const data = (await res.json()) as { text?: unknown };
    return NextResponse.json({ text: typeof data.text === "string" ? data.text.trim() : "" });
  } catch {
    return jsonError(504, "transcription timed out");
  }
}
