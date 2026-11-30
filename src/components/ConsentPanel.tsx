"use client";

import { useState } from "react";
import type { ConsentState } from "@/lib/consent";
import { errorMessage, postJson, useResource } from "./api";
import { useKoda } from "./KodaContext";
import { formatTime } from "./onboardingTypes";
import styles from "./ImportHistory.module.css";

type Action = { action: "forget-import"; id: string } | { action: "forget-folder" } | { action: "voice"; browserOnly: boolean } | { action: "rerun-setup" };

const KIND_LABEL: Record<string, string> = { takeout: "YouTube history", bibtex: "BibTeX library", ris: "RIS library", drive: "Drive folder", notion: "Notion export" };
const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

interface ConsentPanelProps { onClose: () => void; onChangeAutomation: () => void; onRerunSetup: () => void }

/** Every consent KODA holds, its current state, and a way to change or withdraw it. Plain words. */
export default function ConsentPanel({ onClose, onChangeAutomation, onRerunSetup }: ConsentPanelProps) {
  const { toast } = useKoda();
  const res = useResource<ConsentState>("/api/consent");
  const [confirm, setConfirm] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const c = res.data;

  const send = async (body: Action, done: string) => {
    setBusy(true);
    try {
      res.setData(await postJson<ConsentState>("/api/consent", body));
      setConfirm(null);
      toast(done);
      return true;
    } catch (e: unknown) {
      toast(`Could not change that: ${errorMessage(e)}`);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const forgetButton = (key: string, body: Action, what: string) =>
    confirm === key ? (
      <span className={styles.actions}>
        <span className="muted">Forget {what}? Your taste is rebuilt without it. Saved notes stay.</span>
        <button type="button" className="btn btn-primary" disabled={isBusy} onClick={() => void send(body, `Forgot ${what}.`)}>Yes, forget</button>
        <button type="button" className="btn" onClick={() => setConfirm(null)}>Keep</button>
      </span>
    ) : (
      <button type="button" className="btn" onClick={() => setConfirm(key)}>Forget</button>
    );

  return (
    <div className={styles.wrap} role="group" aria-labelledby="consent-title">
      <h3 id="consent-title" className={styles.title}>Privacy &amp; consent</h3>
      <p className="muted">What KODA keeps, and how to change your mind. Forgetting never deletes notes in your vault.</p>
      {res.error && <p className="error-line">{res.error}</p>}
      {c && (
        <ul className={styles.ledger}>
          <li>
            <strong>Daily updates</strong>
            <span>{c.automation ? (c.automation.mode === "auto" ? `Automatic, every day at ${formatTime(c.automation.hour, c.automation.minute)}` : "Manual: KODA runs only when you press Run") : "Not chosen yet"}</span>
            <button type="button" className="btn" onClick={onChangeAutomation}>Change</button>
          </li>
          <li>
            <strong>Interest topics{c.folder ? " & folder" : ""}</strong>
            <span>
              {c.topics.length ? c.topics.join(", ") : "None"}
              {c.folder && ` · learned from “${c.folder.name}” (${c.folder.files} file names, ${day(c.folder.scannedAt)})`}
            </span>
            {c.topics.length > 0 || c.folder ? forgetButton("folder", { action: "forget-folder" }, "these topics") : <span />}
          </li>
          {c.imports.map((i) => (
            <li key={i.id}>
              <strong>{KIND_LABEL[i.kind] ?? i.kind}</strong>
              <span>{i.kept} of {i.total} records, imported {day(i.at)} (counted as “{i.signal}”)</span>
              {forgetButton(i.id, { action: "forget-import", id: i.id }, `this ${KIND_LABEL[i.kind] ?? "import"}`)}
            </li>
          ))}
          {c.imports.length === 0 && (
            <li>
              <strong>History imports</strong>
              <span>None. Add one with “Teach KODA your taste”.</span>
              <span />
            </li>
          )}
          <li>
            <strong>Avatar voice</strong>
            <span>
              {c.voice.browserOnly
                ? "Browser voice only: what the avatar says never leaves this computer."
                : c.voice.elevenConfigured
                  ? `${c.voice.avatar ?? "Default"} avatar. To make the voice, the text it speaks is sent to ElevenLabs.`
                  : `${c.voice.avatar ?? "Default"} avatar. ElevenLabs isn't set up, so the voice is made on this computer.`}
            </span>
            <button type="button" className="btn" disabled={isBusy} aria-pressed={c.voice.browserOnly} onClick={() => void send({ action: "voice", browserOnly: !c.voice.browserOnly }, c.voice.browserOnly ? "Neural voice allowed again." : "Browser voice only.")}>
              {c.voice.browserOnly ? "Allow ElevenLabs" : "Use browser voice only"}
            </button>
          </li>
        </ul>
      )}
      <div className={styles.actions}>
        <button type="button" className="btn" disabled={isBusy} onClick={() => void send({ action: "rerun-setup" }, "Setup reopened.").then((ok) => ok && onRerunSetup())}>Re-run setup</button>
        <button type="button" className="btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
