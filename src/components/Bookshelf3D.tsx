"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { NoteCard } from "@/lib/types";
import Atmosphere from "./library/Atmosphere";
import BookInstances from "./library/BookInstances";
import { Bookcases, SpineTitles } from "./library/Bookcases";
import CameraRig from "./library/CameraRig";
import { HoverBook, OpenBook } from "./library/FeatureBook";
import { buildRoom, shelfOf } from "./library/layout";
import styles from "./Library.module.css";
import roomStyles from "./library/Room.module.css";

interface ShelfProps {
  notes: NoteCard[];
  /** Slugs matching search/filters (glow); others dim. null = no filter active. */
  matches: Set<string> | null;
  fresh: Set<string>;
  selected: string | null;
  onSelect: (slug: string) => void;
}

const isTyping = (t: EventTarget | null): boolean => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

export default function Bookshelf3D({ notes, matches, fresh, selected, onSelect }: ShelfProps) {
  const room = useMemo(() => buildRoom(notes), [notes]);
  const [focus, setFocus] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [opening, setOpening] = useState<number | null>(null);
  const hasOpened = useRef(false);
  const isReduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const caseCount = room.cases.length;
  const focusCase = room.cases[Math.min(focus, caseCount - 1)];

  const step = useCallback((d: number) => setFocus((f) => (f + d + caseCount) % caseCount), [caseCount]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  // Follow selection made elsewhere (list, wikilinks): walk to its case and pull that book out.
  useEffect(() => {
    if (selected === null) {
      if (hasOpened.current) setOpening(null);
      return;
    }
    const i = room.books.findIndex((b) => b.note.slug === selected);
    if (i < 0) return;
    setFocus(room.books[i].caseIndex);
    if (!isReduced) setOpening((cur) => (cur === i ? cur : i));
  }, [selected, room, isReduced]);

  // Walk to the bookcase holding the most matches when a filter narrows the room.
  useEffect(() => {
    if (!matches || matches.size === 0) return;
    const perCase = new Map<number, number>();
    for (const b of room.books) if (matches.has(b.note.slug)) perCase.set(b.caseIndex, (perCase.get(b.caseIndex) ?? 0) + 1);
    const best = [...perCase].sort((a, b) => b[1] - a[1])[0];
    if (best) setFocus(best[0]);
  }, [matches, room]);

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  const hover = useCallback((i: number | null) => {
    setHovered((cur) => (cur === i ? cur : i));
    document.body.style.cursor = i === null ? "" : "pointer";
  }, []);

  const pick = (i: number) => {
    hover(null);
    const slug = room.books[i].note.slug;
    if (isReduced) return onSelect(slug);
    hasOpened.current = false;
    setOpening(i);
    setFocus(room.books[i].caseIndex);
  };

  const openBook = opening === null ? null : room.books[opening];
  const hoverBook = hovered === null || hovered === opening ? null : room.books[hovered];
  const hiddenIndex = opening ?? hovered;
  const focusBooks = useMemo(() => room.books.filter((b) => b.caseIndex === focusCase?.index), [room, focusCase]);

  return (
    <div className={styles.canvasWrap} role="img" aria-label={`3D reading room with ${notes.length} books on ${caseCount} bookcases. Use the list view for keyboard navigation.`}>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.6, 0], fov: 52, near: 0.05, far: 40 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
        <Atmosphere focusCase={focusCase} isReduced={isReduced} />
        <CameraRig focusCase={focusCase} isReduced={isReduced} />
        <Bookcases cases={room.cases} focus={focusCase?.index ?? 0} onFocus={setFocus} />
        <BookInstances books={room.books} matches={matches} hiddenIndex={hiddenIndex} fresh={fresh} isReduced={isReduced} onHover={hover} onPick={pick} />
        <SpineTitles books={focusBooks} hiddenSlug={hiddenIndex === null ? null : room.books[hiddenIndex]?.note.slug ?? null} matches={matches} />
        {hoverBook && <HoverBook key={hoverBook.note.slug} book={hoverBook} onOut={() => hover(null)} onPick={() => pick(hovered ?? 0)} />}
        {openBook && (
          <OpenBook
            key={openBook.note.slug}
            book={openBook}
            onOpened={() => {
              hasOpened.current = true;
              onSelect(openBook.note.slug);
            }}
          />
        )}
      </Canvas>
      <div className={roomStyles.roomNav}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(-1)} aria-label="Previous bookcase">
          <span aria-hidden>←</span>
        </button>
        <span className={roomStyles.roomTopic}>
          {focusCase?.topic === "underrated" ? "Underrated gems" : focusCase?.topic}
          <span className="mono">
            {" "}
            {(focusCase?.index ?? 0) + 1}/{caseCount}
          </span>
        </span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(1)} aria-label="Next bookcase">
          <span aria-hidden>→</span>
        </button>
      </div>
      {hoverBook && (
        <div className={`${styles.tooltip} ${styles.hoverCaption}`} aria-hidden>
          <span className="serif">{hoverBook.note.title}</span>
          <span className={styles.tooltipMeta}>
            {shelfOf(hoverBook.note)} · {hoverBook.note.status} · click to open
          </span>
        </div>
      )}
      <p className={roomStyles.roomHint}>← → walk the room · hover a spine · click to open</p>
    </div>
  );
}
