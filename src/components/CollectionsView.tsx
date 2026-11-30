"use client";

import { useState } from "react";
import { useResource } from "./api";
import type { VaultIndex } from "./api";
import LibraryView from "./LibraryView";
import VideoSources from "./VideoSources";
import NotePanel from "./NotePanel";
import WikiPanel from "./WikiPanel";
import styles from "./notebook/Workspace.module.css";

/** Collections: the library (3D shelf or list) and the compiled wiki underneath it. */
export default function CollectionsView() {
  const vault = useResource<VaultIndex>("/api/vault");
  const [reading, setReading] = useState<string | null>(null);
  const notes = vault.data?.notes ?? [];
  // Wiki links carry either a paper slug or a bare concept slug; concepts are served as "concept-<slug>".
  const open = (slug: string) => setReading(notes.some((n) => n.slug === slug) || slug.startsWith("concept-") ? slug : `concept-${slug}`);

  return (
    <div className={styles.collections}>
      <LibraryView />
      <VideoSources />
      <WikiPanel onOpen={open} />
      {reading && (
        <div className={styles.noteDrawer}>
          <NotePanel key={reading} slug={reading} onClose={() => setReading(null)} onSelect={setReading} notes={notes} />
        </div>
      )}
    </div>
  );
}
