/** Mic capture for calls: echo-cancelled stream + analyser for VAD, per-utterance recording, server Whisper transcription. */

export interface Mic { stream: MediaStream; analyser: AnalyserNode; buf: Float32Array<ArrayBuffer>; close: () => void }
export interface Recording { stop: () => Promise<Blob | null>; discard: () => void }

const CONSTRAINTS: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const RECORD_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

/** Null when the browser has no mic API or the user denied it (the hook then falls back to result timing). */
export async function openMic(): Promise<Mic | null> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return null;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: CONSTRAINTS });
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    return {
      stream,
      analyser,
      buf: new Float32Array(analyser.fftSize),
      close: () => {
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      },
    };
  } catch {
    return null;
  }
}

export function startRecording(stream: MediaStream): Recording | null {
  if (typeof MediaRecorder === "undefined") return null;
  const type = RECORD_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  if (!type) return null;
  const rec = new MediaRecorder(stream, { mimeType: type });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  rec.start();
  return {
    stop: () =>
      new Promise<Blob | null>((resolve) => {
        if (rec.state === "inactive") return resolve(null);
        rec.onstop = () => resolve(chunks.length ? new Blob(chunks, { type }) : null);
        rec.stop();
      }),
    discard: () => {
      rec.onstop = null;
      if (rec.state !== "inactive") rec.stop();
    },
  };
}

let serverStt = true;

/** Whisper text via /api/stt, or null (no key -> stops asking; timeout/error -> keep the browser transcript). */
export async function transcribe(blob: Blob, signal: AbortSignal): Promise<string | null> {
  if (!serverStt) return null;
  const form = new FormData();
  form.append("audio", blob, "utterance");
  try {
    const res = await fetch("/api/stt", { method: "POST", body: form, signal });
    if (res.status === 501) serverStt = false;
    if (!res.ok) return null;
    const data = (await res.json()) as { text?: unknown };
    return typeof data.text === "string" ? data.text : null;
  } catch {
    return null;
  }
}
