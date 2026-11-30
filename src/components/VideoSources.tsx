"use client";

import { useState, type ChangeEvent, type CSSProperties } from "react";
import { errorMessage, postJson, useResource } from "./api";
import type { RankedVideo } from "@/lib/watch/videos";

interface VideosResponse { videos: RankedVideo[]; health: string; follows: number }
interface FiledResponse { status: string; slug?: string; notebookId?: string; message?: string; reason?: string }

const row: CSSProperties = { display: "grid", gridTemplateColumns: "120px 1fr", gap: 12, padding: "10px 0", borderTop: "1px solid var(--hairline)" };
const thumb: CSSProperties = { width: 120, height: 68, objectFit: "cover", borderRadius: 6, background: "var(--raised)" };
const box: CSSProperties = { width: "100%", minHeight: 120, background: "var(--surface)", color: "var(--text)", border: "1px solid var(--hairline)", borderRadius: 6, padding: 8 };

/** "Add transcript": paste from YouTube's own transcript panel, or transcribe a recording you own. */
function TranscriptForm({ video, onDone }: { video: RankedVideo; onDone: (msg: string) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const data = (await res.json()) as { transcript?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? `transcription failed (${res.status})`);
      setText(data.transcript ?? "");
    } catch (x) {
      setErr(errorMessage(x));
    } finally {
      setBusy(false);
    }
  };

  const file = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await postJson<FiledResponse>("/api/videos/transcript", { title: video.title, url: video.url, channel: video.channel, transcript: text });
      onDone(r.status === "filed" ? `Study note [[${r.slug}]] filed; notebook ready in Studio` : `Not filed: ${r.reason ?? r.status}`);
    } catch (x) {
      setErr(errorMessage(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ gridColumn: "1 / -1", display: "grid", gap: 8 }}>
      <label className="label" htmlFor={`tx-${video.id}`}>Paste the transcript (YouTube: ⋯ → Show transcript → copy)</label>
      <textarea id={`tx-${video.id}`} style={box} value={text} onChange={(e) => setText(e.target.value)} placeholder="0:00 Intro…" />
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <label className="btn btn-sm">
          Transcribe a recording you own
          <input type="file" accept=".mp3,.m4a,.wav,.webm,.mp4" hidden onChange={upload} disabled={busy} />
        </label>
        <button type="button" className="btn btn-sm btn-primary" disabled={busy || text.trim().length < 40} onClick={file}>
          {busy ? "Working…" : "Make study note"}
        </button>
        {err && <span role="alert" className="mono">{err}</span>}
      </div>
    </div>
  );
}

function FollowImport({ onDone }: { onDone: (msg: string) => void }) {
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const r = await postJson<{ followed: number; total: number }>("/api/videos", { action: "follows", csv: await f.text() });
      onDone(`Following ${r.followed} channels from your subscriptions (${r.total} total)`);
    } catch (x) {
      onDone(errorMessage(x));
    }
  };
  return (
    <label className="btn btn-sm" title="Google Takeout → YouTube and YouTube Music → subscriptions/subscriptions.csv">
      Follow my YouTube subscriptions
      <input type="file" accept=".csv" hidden onChange={pick} />
    </label>
  );
}

/** Videos: today's best talks from official channel feeds, ranked by your taste. Only what you save reaches the vault. */
export default function VideoSources() {
  const res = useResource<VideosResponse>("/api/videos");
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const save = async (v: RankedVideo) => {
    try {
      const r = await postJson<FiledResponse>("/api/videos", { action: "save", id: v.id });
      setMsg(r.message ?? "Saved");
    } catch (x) {
      setMsg(errorMessage(x));
    }
  };

  return (
    <section aria-labelledby="videos-h" style={{ padding: "16px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <h2 id="videos-h" className="serif">Videos</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <FollowImport onDone={setMsg} />
          <span className="mono" style={{ color: "var(--muted)" }}>Uses your Takeout export — no Google login</span>
        </div>
      </div>
      <p className="mono" style={{ color: "var(--muted)" }}>
        From official channel RSS{res.data?.follows ? ` + ${res.data.follows} channels you follow` : ""}. Transcripts only from text you paste or files you own.
      </p>
      {msg && <p role="status" className="mono">{msg}</p>}
      {res.error && <p role="alert">Videos unavailable: {res.error}</p>}
      {!res.data && !res.error && <p className="mono">Loading today&apos;s videos…</p>}
      {res.data?.videos.length === 0 && <p className="mono">No videos right now (feeds {res.data.health}).</p>}
      {res.data?.videos.map((v) => (
        <article key={v.id} style={row}>
          {v.thumbnailUrl ? <img src={v.thumbnailUrl} alt="" style={thumb} loading="lazy" width={120} height={68} /> : <div style={thumb} />}
          <div>
            <p className="mono" style={{ color: "var(--muted)", margin: 0 }}>{v.channel}</p>
            <h3 style={{ margin: "2px 0", fontSize: "1rem" }}>{v.title}</h3>
            <p className="mono" style={{ margin: 0, color: "var(--leaf)" }}>{v.why}</p>
            <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-sm" onClick={() => save(v)}>Save</button>
              <a className="btn btn-sm" href={v.url} target="_blank" rel="noopener noreferrer">Open on YouTube</a>
              <button type="button" className="btn btn-sm" aria-expanded={open === v.id} onClick={() => setOpen(open === v.id ? null : v.id)}>Add transcript</button>
            </div>
          </div>
          {open === v.id && <TranscriptForm video={v} onDone={(m) => { setMsg(m); setOpen(null); }} />}
        </article>
      ))}
    </section>
  );
}
