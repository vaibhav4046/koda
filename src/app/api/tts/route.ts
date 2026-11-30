/**
 * POST /api/tts {text, voice:"A"|"B"} -> audio. Provider order: ElevenLabs (flash model, low latency)
 * -> local Piper -> 501, so the browser falls back to speechSynthesis. Results are cached in memory by text hash.
 */
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { z } from "zod";
import { jsonError, parseBody } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ text: z.string().trim().min(1).max(2000), voice: z.enum(["A", "B"]) });
type Voice = z.infer<typeof Body>["voice"];

const PIPER_TIMEOUT_MS = 30_000;
const ELEVEN_TIMEOUT_MS = 15_000;
const ELEVEN_BACKOFF_MS = 5 * 60_000;
const CACHE_MAX = 200;
// Premade voices (verified via GET /v1/voices): Chris "Charming, Down-to-Earth" (conversational) and Jessica "Playful, Bright, Warm".
const ELEVEN_VOICES: Record<Voice, string> = { A: "iP95p4xoKVk53GoZ742B", B: "cgSgspJ2msm6clMCkdW9" };

interface Clip { bytes: Uint8Array; type: string }
const store = globalThis as typeof globalThis & { __kodaTts?: Map<string, Clip>; __kodaElevenDownUntil?: number };
const cache: Map<string, Clip> = (store.__kodaTts ??= new Map());

function remember(key: string, clip: Clip): void {
  cache.set(key, clip);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string);
}

async function elevenLabs(text: string, voice: Voice): Promise<Clip | null> {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key || (store.__kodaElevenDownUntil ?? 0) > Date.now()) return null;
  const voiceId = (voice === "A" ? process.env.ELEVENLABS_VOICE_A : process.env.ELEVENLABS_VOICE_B) ?? ELEVEN_VOICES[voice];
  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json", accept: "audio/mpeg" },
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
    return { bytes: new Uint8Array(await res.arrayBuffer()), type: "audio/mpeg" };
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
    return { bytes: new Uint8Array(await fs.readFile(out)), type: "audio/wav" };
  } catch {
    return null;
  } finally {
    await fs.rm(out, { force: true });
  }
}

export async function POST(req: Request): Promise<Response> {
  const body = await parseBody(req, Body);
  if ("error" in body) return body.error;
  const { text, voice } = body.data;
  const key = crypto.createHash("sha256").update(`${voice}\n${text}`).digest("hex");
  const clip = cache.get(key) ?? (await elevenLabs(text, voice)) ?? (await piper(text, voice));
  if (!clip) return jsonError(501, "neural TTS not available; browser speech is used");
  remember(key, clip);
  return new Response(new Uint8Array(clip.bytes), { headers: { "content-type": clip.type, "cache-control": "no-store" } });
}
