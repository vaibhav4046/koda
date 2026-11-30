"use client";

import { useState } from "react";
import styles from "./Call.module.css";

export interface FocusCard {
  slug: string;
  title: string;
  spark: string;
}

/** The papers this call is about, as small side cards; tapping one shows its one-line spark. */
export default function CallFocusCards({ cards }: { cards: FocusCard[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  if (!cards.length) return null;
  return (
    <aside className={styles.focusCards} aria-label="Papers in this call">
      {cards.map((c) => {
        const isOpen = openSlug === c.slug;
        return (
          <button key={c.slug} type="button" className={styles.focusCard} aria-expanded={isOpen}
            onClick={() => setOpenSlug(isOpen ? null : c.slug)}>
            <span className={styles.focusTitle}>{c.title}</span>
            {isOpen && c.spark && <span className={styles.focusSpark}>{c.spark}</span>}
          </button>
        );
      })}
    </aside>
  );
}
