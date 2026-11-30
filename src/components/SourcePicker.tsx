"use client";

import { useState } from "react";
import type { Resource, VaultIndex } from "./api";
import Icon from "./Icon";
import styles from "./Studio.module.css";

interface SourcePickerProps {
  vault: Resource<VaultIndex>;
  selected: string[];
  onChange: (slugs: string[]) => void;
}

export default function SourcePicker({ vault, selected, onChange }: SourcePickerProps) {
  const [isOpen, setOpen] = useState(false);
  const notes = vault.data?.notes ?? [];
  const toggle = (slug: string) =>
    onChange(selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug]);

  return (
    <aside className={`panel ${styles.sources}`} aria-label="Sources">
      <button
        type="button"
        className={styles.sourcesToggle}
        aria-expanded={isOpen}
        aria-controls="studio-sources"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="label">Sources</span>
        <span className="mono muted">{selected.length ? `${selected.length} selected` : "all"}</span>
        <Icon name="chevronDown" size={14} />
      </button>
      <div id="studio-sources" className={`${styles.sourcesBody} ${isOpen ? styles.sourcesOpen : ""}`}>
        <div className={styles.sourcesHead}>
          <span className="label">Sources</span>
          <span className="mono muted">
            {selected.length} / {notes.length}
          </span>
        </div>
        <div className={styles.sourcesActions}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(notes.map((n) => n.slug))}>
            All
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([])}>
            None
          </button>
        </div>
        {vault.isLoading && (
          <div className={styles.sourceSkeletons}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: 36 }} />
            ))}
          </div>
        )}
        {vault.error && !vault.data && (
          <div className={styles.sourceError}>
            <span className="error-line">{vault.error}</span>
            <button type="button" className="btn btn-sm" onClick={vault.reload}>
              Retry
            </button>
          </div>
        )}
        {!vault.isLoading && !vault.error && notes.length === 0 && <div className="empty">Vault is empty.</div>}
        <ul className={styles.sourceList}>
          {notes.map((n) => (
            <li key={n.slug}>
              <label className={styles.sourceItem}>
                <input type="checkbox" aria-label={n.title} checked={selected.includes(n.slug)} onChange={() => toggle(n.slug)} />
                <span className={styles.sourceText}>
                  <span className={styles.sourceName}>{n.title}</span>
                  <span className={styles.sourceMeta}>{n.tags.slice(0, 2).join(" · ") || n.source}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <p className={styles.sourcesHint}>No selection searches the whole vault.</p>
      </div>
    </aside>
  );
}
