/**
 * POST /api/transcribe (multipart: file=<audio/video the user owns>) -> { transcript } as "m:ss text" lines.
 * Groq Whisper (whisper-large-v3-turbo). Only for recordings the user owns; KODA never downloads from YouTube.
 * 501 without GROQ_API_KEY, 413 over 25 MB, 415 for other types.
 */
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api";
import { formatStamp } from "@/lib/transcriptNote";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 25 * 1024 * 1024; // Groq free-tier file cap
const TIMEOUT_MS = 120_000;
const TYPES = /\.(mp3|m4a|wav|webm|mp4)$/i;

interface WhisperSegment { start?: unknown; text?: unknown }

export async function POST(req: Request): Promise<NextResponse> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return jsonError(501, "transcription needs GROQ_API_KEY in .env (free at console.groq.com); you can still paste a transcript");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) return jsonError(413, "file over 25 MB");
  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return jsonError(400, "body must be multipart form data");
  }
  if (!(file instanceof File) || file.size === 0) return jsonError(400, "file: required");
  if (file.size > MAX_BYTES) return jsonError(413, "file over 25 MB");
  if (!TYPES.test(file.name)) return jsonError(415, "file must be mp3, m4a, wav, webm or mp4");

  const form = new FormData();
  form.append("file", file, file.name);
  form.append("model", "whisper-large-v3-turbo");
  form.append("response_format", "verbose_json");
  form.append("temperature", "0");
  try {
    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.any([AbortSignal.timeout(TIMEOUT_MS), req.signal]),
    });
    if (!res.ok) return jsonError(res.status === 429 ? 429 : 502, `transcription failed (${res.status})`);
    const data = (await res.json()) as { text?: unknown; segments?: WhisperSegment[] };
    const lines = (data.segments ?? []).flatMap((s) => (typeof s.start === "number" && typeof s.text === "string" ? [`${formatStamp(s.start)} ${s.text.trim()}`] : []));
    return NextResponse.json({ transcript: lines.length ? lines.join("\n") : typeof data.text === "string" ? data.text.trim() : "" });
  } catch {
    return jsonError(504, "transcription timed out");
  }
}
