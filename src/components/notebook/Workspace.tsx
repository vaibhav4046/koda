"use client";

import { useMemo, useState } from "react";
import type { NoteCard } from "@/lib/types";
import { errorMessage, useResource } from "../api";
import type { VaultIndex } from "../api";
import ChatThread from "../ChatThread";
import Icon from "../Icon";
import { useKoda } from "../KodaContext";
import type { OpenNotebook } from "../KodaContext";
import NotePanel from "../NotePanel";
import { starterQuestions } from "./derive";
import SourcesPane from "./SourcesPane";
import StudioPane from "./StudioPane";
import { useNotebooks } from "./useNotebooks";
import WorkspaceHeader from "./WorkspaceHeader";
import styles from "./Workspace.module.css";

type MobilePane = "sources" | "chat" | "studio";
const PANES: { id: MobilePane; label: string }[] = [
  { id: "sources", label: "Sources" },
  { id: "chat", label: "Chat" },
  { id: "studio", label: "Studio" },
];

/** Three rounded panes over one notebook: sources (scope), cited chat, studio outputs. Unsaved scopes keep their slugs locally until saved. */
export default function Workspace({ notebook }: { notebook: OpenNotebook }) {
  const { openNotebook, toast } = useKoda();
  const book = useNotebooks();
  const vault = useResource<VaultIndex>("/api/vault");
  const [draftSlugs, setDraftSlugs] = useState(notebook.slugs);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [pane, setPane] = useState<MobilePane>("chat");
  const [reading, setReading] = useState<string | null>(null);

  const saved = notebook.id ? book.notebooks.find((n) => n.id === notebook.id) : undefined;
  const slugs = saved?.slugs ?? draftSlugs;
  const allNotes = useMemo(() => vault.data?.notes ?? [], [vault.data]);
  const bySlug = useMemo(() => new Map(allNotes.map((n) => [n.slug, n])), [allNotes]);
  const sources = useMemo(() => slugs.map((s) => bySlug.get(s)).filter((n): n is NoteCard => n !== undefined), [slugs, bySlug]);
  const selected = useMemo(() => new Set(sources.map((n) => n.slug).filter((s) => !excluded.has(s))), [sources, excluded]);
  const scope = [...selected];
  const starters = useMemo(() => starterQuestions(sources), [sources]);

  const write = async (patch: { addSlugs?: string[]; removeSlugs?: string[]; watchTopic?: string }) => {
    if (!notebook.id) {
      setDraftSlugs((d) => [...new Set([...d, ...(patch.addSlugs ?? [])])].filter((s) => !patch.removeSlugs?.includes(s)));
      if (patch.watchTopic) toast("Save this notebook to keep it watching that topic.");
      return;
    }
    try {
      await book.patch(notebook.id, patch);
    } catch (e: unknown) {
      toast(`Could not update notebook: ${errorMessage(e)}`, "danger");
    }
  };

  const addSources = async (add: string[]) => {
    await write({ addSlugs: add });
    vault.reload();
  };

  const saveDraft = async () => {
    try {
      const nb = await book.create({ title: notebook.title, emoji: notebook.emoji, slugs: draftSlugs });
      openNotebook(nb);
      toast(`Saved "${nb.title}" to your notebooks.`);
    } catch (e: unknown) {
      toast(`Could not save: ${errorMessage(e)}`, "danger");
    }
  };

  const toggle = (slug: string) =>
    setExcluded((ex) => {
      const next = new Set(ex);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });

  return (
    <section className={styles.workspace} data-pane={pane} aria-label={`Notebook ${notebook.title}`}>
      <WorkspaceHeader notebook={saved ?? notebook} sourceCount={vault.data ? sources.length : slugs.length} isSaved={Boolean(notebook.id)} onSave={() => void saveDraft()} book={book} />
      <div className={styles.paneTabs} role="tablist" aria-label="Notebook panes">
        {PANES.map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={pane === p.id} onClick={() => setPane(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
      {vault.error && !vault.data && <p className="error-line">Could not load the vault: {vault.error}</p>}
      <div className={styles.panes}>
        <SourcesPane
          sources={sources}
          candidates={allNotes.filter((n) => !slugs.includes(n.slug))}
          selected={selected}
          onToggle={toggle}
          onAdd={addSources}
          onRemove={(slug) => void write({ removeSlugs: [slug] })}
          onWatch={(topic) => void write({ watchTopic: topic })}
        />
        <div className={styles.chatPane}>
          <ChatThread slugs={scope} starters={starters} sourceLabel={`${scope.length} source${scope.length === 1 ? "" : "s"}`} />
          <p className={styles.disclaimer}>
            <Icon name="shield" size={12} /> KODA answers only from the checked sources and flags any sentence it cannot cite.
          </p>
        </div>
        <StudioPane title={notebook.title} scope={scope} sources={sources.filter((n) => selected.has(n.slug))} onOpenNote={setReading} />
      </div>
      {reading && (
        <div className={styles.noteDrawer}>
          <NotePanel key={reading} slug={reading} onClose={() => setReading(null)} onSelect={setReading} notes={allNotes} />
        </div>
      )}
    </section>
  );
}
