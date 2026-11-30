"use client";

import { useRef, useState } from "react";
import type { NoteCard, PodcastMode, StudioResult } from "@/lib/types";
import { errorMessage, postJson } from "../api";
import Icon from "../Icon";
import type { IconName } from "../Icon";
import { useKoda } from "../KodaContext";
import { StudioResultView } from "../StudioOutputs";
import AdaptiveQuiz from "./AdaptiveQuiz";
import MindMap from "./MindMap";
import CompareTable from "./CompareTable";
import StudyView from "./StudyView";
import styles from "./Workspace.module.css";

type ServerKind = StudioResult["kind"];
type TileId = ServerKind | "mindmap" | "call" | "adaptive";

const TILES: { id: TileId; label: string; hint: string; icon: IconName }[] = [
  { id: "podcast", label: "Audio overview", hint: "Two hosts, cited", icon: "wave" },
  { id: "brief", label: "Reading brief", hint: "What to read first", icon: "list" },
  { id: "report", label: "Report", hint: "Findings and gaps", icon: "doc" },
  { id: "mindmap", label: "Mind map", hint: "Sources and shared ideas", icon: "spark" },
  { id: "flashcards", label: "Flashcards", hint: "8 cited cards", icon: "cube" },
  { id: "quiz", label: "Quiz", hint: "5 questions", icon: "check" },
  { id: "adaptive", label: "Adaptive quiz", hint: "Learns what you know", icon: "spark" },
  { id: "guide", label: "Study guide", hint: "Glossary + review", icon: "doc" },
  { id: "compare", label: "Compare papers", hint: "Side-by-side table", icon: "list" },
  { id: "timeline", label: "Timeline", hint: "What changed when", icon: "clock" },
  { id: "call", label: "Talk it through", hint: "Voice call with KODA", icon: "phone" },
];

const MODES: { id: PodcastMode; label: string }[] = [
  { id: "brief", label: "Brief (2 min)" },
  { id: "deep", label: "Deep dive" },
  { id: "critique", label: "Critique" },
  { id: "debate", label: "Debate" },
];

interface Output {
  id: number;
  label: string;
  createdAt: string;
  result?: StudioResult;
  isMap?: boolean;
  isAdaptive?: boolean;
}

interface StudioPaneProps {
  title: string;
  scope: string[];
  sources: NoteCard[];
  onOpenNote: (slug: string) => void;
}

export default function StudioPane({ title, scope, sources, onOpenNote }: StudioPaneProps) {
  const { openCall, killed, toast } = useKoda();
  const [pending, setPending] = useState<TileId | null>(null);
  const [outputs, setOutputs] = useState<Output[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [mode, setMode] = useState<PodcastMode>("deep");
  const nextId = useRef(0);

  const save = (out: Omit<Output, "id" | "createdAt">) => {
    const id = ++nextId.current;
    setOutputs((o) => [{ ...out, id, createdAt: new Date().toISOString() }, ...o]);
    setOpenId(id);
  };

  const run = async (tile: (typeof TILES)[number]) => {
    if (tile.id === "call") return openCall({ focusSlugs: scope.slice(0, 8), origin: "notebook" });
    if (tile.id === "mindmap") return save({ label: `Mind map · ${sources.length} sources`, isMap: true });
    if (tile.id === "adaptive") return save({ label: "Adaptive quiz", isAdaptive: true });
    setPending(tile.id);
    try {
      const result = await postJson<StudioResult>("/api/studio", { kind: tile.id, slugs: scope.length ? scope : undefined, mode: tile.id === "podcast" ? mode : undefined });
      save({ label: tile.id === "podcast" ? `Audio · ${MODES.find((m) => m.id === mode)?.label}` : tile.label, result });
    } catch (e: unknown) {
      toast(`${tile.label} failed: ${errorMessage(e)}`, "danger");
    } finally {
      setPending(null);
    }
  };

  const open = outputs.find((o) => o.id === openId);

  return (
    <section className={`${styles.pane} ${styles.studio}`} aria-labelledby="nb-studio">
      <header className={styles.paneHead}>
        <h2 id="nb-studio" className={styles.paneTitle}>Studio</h2>
        <span className="mono muted">{scope.length ? `${scope.length} sources` : "whole vault"}</span>
      </header>
      <div className={styles.tiles}>
        {TILES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={styles.tile}
            data-tile={t.id}
            onClick={() => void run(t)}
            disabled={pending !== null || (t.id === "call" && killed) || (t.id === "mindmap" && sources.length === 0)}
            aria-busy={pending === t.id}
          >
            {pending === t.id ? <span className="spinner" aria-hidden="true" /> : <Icon name={t.icon} size={18} />}
            <span className={styles.tileLabel}>{t.label}</span>
            <span className={styles.tileHint}>{t.hint}</span>
          </button>
        ))}
      </div>

      <label className={styles.modeRow}>
        <span>Audio style</span>
        <select className={styles.select} value={mode} onChange={(e) => setMode(e.target.value as PodcastMode)}>
          {MODES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
      </label>
      <h3 className={styles.savedTitle}>Saved outputs</h3>
      {outputs.length === 0 && <p className={styles.hint}>Outputs you generate are saved here, each grounded in this notebook&apos;s sources.</p>}
      <ul className={styles.saved}>
        {outputs.map((o) => (
          <li key={o.id}>
            <button type="button" className={styles.savedItem} aria-expanded={o.id === openId} onClick={() => setOpenId(o.id === openId ? null : o.id)}>
              <span>{o.label}</span>
              <span className="mono muted">{new Date(o.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
            </button>
          </li>
        ))}
      </ul>
      {open?.isAdaptive && <AdaptiveQuiz key={open.id} scope={scope} />}
      {open?.isMap && <MindMap title={title} notes={sources} onOpenNote={onOpenNote} />}
      {open?.result && <OutputView result={open.result} scope={scope} />}
    </section>
  );
}

function OutputView({ result, scope }: { result: StudioResult; scope: string[] }) {
  if (result.table) return <CompareTable result={result} />;
  if (result.cards || result.quiz) return <StudyView result={result} />;
  return <StudioResultView result={result} slugs={scope} />;
}
