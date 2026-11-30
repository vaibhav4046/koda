/**
 * POST /api/tts {text, voice?:"A"|"B", avatar?:AvatarId} -> audio; with ?timing=1 -> JSON {audio (base64), type, visemes}. `avatar` picks that avatar's voice from the
 * server-side allowlist in lib/avatars (clients can never send a raw voice id). Provider order: ElevenLabs (flash model, low latency)
 * -> local Piper -> 501, so the browser falls back to speechSynthesis. Results are cached in memory by text hash.
 */
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { jsonError, parseBody } from "@/lib/api";
import { loadSettings } from "@/lib/settings";
import { visemesFromAlignment } from "@/lib/visemes";
import type { Alignment, VisemeCue } from "@/lib/visemes";
import { TtsBody, elevenVoiceFor } from "./voices";
import type { HostVoice } from "./voices";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Voice = HostVoice;

const PIPER_TIMEOUT_MS = 30_000;
const ELEVEN_TIMEOUT_MS = 15_000;
const ELEVEN_BACKOFF_MS = 5 * 60_000;
const CACHE_MAX = 200;

/** visemes is empty when the provider gave no timing (Piper): the client then lip-syncs from loudness only. */
interface Clip { bytes: Uint8Array; type: string; visemes: VisemeCue[] }
interface ElevenTimed { audio_base64: string; alignment?: Alignment | null }
const store = globalThis as typeof globalThis & { __kodaTts?: Map<string, Clip>; __kodaElevenDownUntil?: number };
const cache: Map<string, Clip> = (store.__kodaTts ??= new Map());

function remember(key: string, clip: Clip): void {
  cache.set(key, clip);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string);
}

async function elevenLabs(text: string, voiceId: string): Promise<Clip | null> {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key || (store.__kodaElevenDownUntil ?? 0) > Date.now()) return null;
  try {
    // with-timestamps returns the mp3 plus per-character timing (lip-sync). Small mp3 + latency level 3 = fastest first byte;
    // the call client requests one clip per streamed clause, so visemes stay exact per clause.
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_22050_32&optimize_streaming_latency=3`, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json" },
      signal: AbortSignal.timeout(ELEVEN_TIMEOUT_MS),
      body: JSON.stringify({
        text,
        model_id: "eleven_flash_v2_5",
        voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true },
      }),
    });
    if (!res.ok) {
      // Bad key, out of credits or rate-limited: stop asking for a while and fall through to the next provider.
      if ([401, 402, 403, 429].includes(res.status)) store.__kodaElevenDownUntil = Date.now() + ELEVEN_BACKOFF_MS;
      return null;
    }
    const data = (await res.json()) as ElevenTimed;
    return { bytes: new Uint8Array(Buffer.from(data.audio_base64, "base64")), type: "audio/mpeg", visemes: data.alignment ? visemesFromAlignment(data.alignment) : [] };
  } catch {
    return null;
  }
}

function runPiper(exe: string, model: string, text: string, out: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(exe, ["--model", model, "--output_file", out], { stdio: ["pipe", "ignore", "pipe"] });
    const timer = setTimeout(() => child.kill(), PIPER_TIMEOUT_MS);
    let stderr = "";
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`piper exited ${code}: ${stderr.slice(-300)}`));
    });
    child.stdin.end(text);
  });
}

async function piper(text: string, voice: Voice): Promise<Clip | null> {
  const exe = process.env.PIPER_PATH;
  const model = voice === "A" ? process.env.PIPER_VOICE_A : process.env.PIPER_VOICE_B;
  if (!exe || !model) return null;
  const out = path.join(os.tmpdir(), `koda-tts-${crypto.randomBytes(6).toString("hex")}.wav`);
  try {
    await runPiper(exe, model, text, out);
    return { bytes: new Uint8Array(await fs.readFile(out)), type: "audio/wav", visemes: [] };
  } catch {
    return null;
  } finally {
    await fs.rm(out, { force: true });
  }
}

export async function POST(req: Request): Promise<Response> {
  // Privacy & consent: "Use browser voice only" keeps spoken text on this device (the client falls back on 501).
  if (loadSettings().browserVoiceOnly) return jsonError(501, "browser voice only (privacy setting)");
  const body = await parseBody(req, TtsBody);
  if ("error" in body) return body.error;
  const { text, voice, avatar } = body.data;
  const voiceId = elevenVoiceFor({ voice, avatar });
  const key = crypto.createHash("sha256").update(`${voiceId}\n${text}`).digest("hex");
  const clip = cache.get(key) ?? (await elevenLabs(text, voiceId)) ?? (await piper(text, voice));
  if (!clip) return jsonError(501, "neural TTS not available; browser speech is used");
  remember(key, clip);
  if (new URL(req.url).searchParams.get("timing") === "1") {
    return Response.json({ audio: Buffer.from(clip.bytes).toString("base64"), type: clip.type, visemes: clip.visemes }, { headers: { "cache-control": "no-store" } });
  }
  return new Response(new Uint8Array(clip.bytes), { headers: { "content-type": clip.type, "cache-control": "no-store" } });
}
