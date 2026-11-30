"use client";

import { useEffect, useState } from "react";
import { useResource } from "./api";
import type { VaultIndex } from "./api";
import ChatThread from "./ChatThread";
import { useKoda } from "./KodaContext";
import SourcePicker from "./SourcePicker";
import StudioOutputs from "./StudioOutputs";
import styles from "./Studio.module.css";

export default function StudioView() {
  const vault = useResource<VaultIndex>("/api/vault");
  const { studioSlugs } = useKoda();
  const [selected, setSelected] = useState<string[]>(studioSlugs);

  // Another view ("Open in Studio", "Ask about this") handed us a scope: adopt it.
  useEffect(() => {
    if (studioSlugs.length) setSelected(studioSlugs);
  }, [studioSlugs]);

  return (
    <section className={styles.chapter} aria-labelledby="studio-heading">
      <header className={styles.chapterHead}>
        <h1 id="studio-heading" className="display display-section">
          Studio
        </h1>
        <p className={styles.chapterLede}>Ask your vault. Every answer cites its notes.</p>
      </header>
      <div className={styles.studio}>
        <SourcePicker vault={vault} selected={selected} onChange={setSelected} />
        <ChatThread slugs={selected} />
        <StudioOutputs slugs={selected} />
      </div>
    </section>
  );
}
