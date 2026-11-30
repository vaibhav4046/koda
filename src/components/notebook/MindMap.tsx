"use client";

import { useMemo, useState } from "react";
import type { NoteCard } from "@/lib/types";
import { mindMapGraph } from "./derive";
import type { MapNode } from "./derive";
import styles from "./Workspace.module.css";

const SIZE = 380;
const R = SIZE / 2 - 28;
const clip = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

interface MindMapProps {
  title: string;
  notes: NoteCard[];
  onOpenNote: (slug: string) => void;
}

/** Radial map computed client-side from the notebook's notes. Hover or focus a node to light up its links; click a source to read it. */
export default function MindMap({ title, notes, onOpenNote }: MindMapProps) {
  const { nodes, edges } = useMemo(() => mindMapGraph(title, notes, R), [title, notes]);
  const [focus, setFocus] = useState<string | null>(null);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const linked = (id: string) => !focus || id === focus || edges.some((e) => (e.from === focus && e.to === id) || (e.to === focus && e.from === id));

  const activate = (n: MapNode) => {
    if (n.kind === "source") onOpenNote(n.id);
    else setFocus(focus === n.id ? null : n.id);
  };

  return (
    <figure className={styles.map}>
      <svg viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`} role="group" aria-label={`Mind map of ${title}`}>
        {edges.map((e) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          const on = !focus || e.from === focus || e.to === focus;
          return <line key={`${e.from}>${e.to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={styles.edge} data-kind={e.kind} data-dim={on ? undefined : "true"} />;
        })}
        {nodes.map((n) => (
          <g
            key={n.id}
            transform={`translate(${n.x} ${n.y})`}
            className={styles.node}
            data-kind={n.kind}
            data-dim={linked(n.id) ? undefined : "true"}
            tabIndex={n.kind === "root" ? -1 : 0}
            role={n.kind === "root" ? undefined : "button"}
            aria-label={n.kind === "source" ? `Open ${n.label}` : n.kind === "tag" ? `Highlight ${n.label}` : undefined}
            onMouseEnter={() => n.kind !== "root" && setFocus(n.id)}
            onMouseLeave={() => setFocus(null)}
            onClick={() => activate(n)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                activate(n);
              }
            }}
          >
            <circle r={n.kind === "root" ? 34 : n.kind === "source" ? 9 : 6} />
            <text y={n.kind === "root" ? 4 : n.kind === "source" ? 22 : -12} textAnchor="middle">
              {clip(n.label, n.kind === "root" ? 12 : 18)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className={styles.hint}>
        {notes.length} sources · {nodes.filter((n) => n.kind === "tag").length} shared tags · dashed lines are wikilinks. Click a paper to read it.
      </figcaption>
    </figure>
  );
}
