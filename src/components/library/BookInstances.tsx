"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { STATUS_COLOR } from "../libraryUtils";
import type { BookSpec } from "./layout";

interface Props {
  books: BookSpec[];
  /** Slugs matching the active search/filters; null = no filter. */
  matches: Set<string> | null;
  /** Instance drawn separately (pulled out or flying), so hide it here. */
  hiddenIndex: number | null;
  fresh: Set<string>;
  isReduced: boolean;
  onHover: (index: number | null) => void;
  onPick: (index: number) => void;
}

const LEAF = new THREE.Color("#68EF3F");
const PULSE_S = 2.4;
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

function tint(base: THREE.Color, slug: string, matches: Set<string> | null): THREE.Color {
  if (!matches) return base.clone();
  return matches.has(slug) ? base.clone().lerp(LEAF, 0.28) : base.clone().multiplyScalar(0.16);
}

/** Every book in the room is one instanced box (one draw call); status LEDs are a second instanced mesh. */
export default function BookInstances({ books, matches, hiddenIndex, fresh, isReduced, onHover, onPick }: Props) {
  const bookMesh = useRef<THREE.InstancedMesh>(null);
  const ledMesh = useRef<THREE.InstancedMesh>(null);
  const pulseStart = useRef<number | null>(null);
  const bases = useMemo(() => books.map((b) => new THREE.Color(b.color)), [books]);
  const freshIdx = useMemo(() => books.flatMap((b, i) => (fresh.has(b.note.slug) ? [i] : [])), [books, fresh]);

  useLayoutEffect(() => {
    const m = bookMesh.current;
    const l = ledMesh.current;
    if (!m || !l) return;
    books.forEach((b, i) => {
      m.setMatrixAt(i, i === hiddenIndex ? ZERO : b.matrix);
      l.setMatrixAt(i, i === hiddenIndex ? ZERO : b.ledMatrix);
    });
    m.instanceMatrix.needsUpdate = true;
    l.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [books, hiddenIndex]);

  useLayoutEffect(() => {
    const m = bookMesh.current;
    const l = ledMesh.current;
    if (!m || !l) return;
    books.forEach((b, i) => {
      m.setColorAt(i, tint(bases[i], b.note.slug, matches));
      const led = new THREE.Color(STATUS_COLOR[b.note.status]);
      l.setColorAt(i, matches && !matches.has(b.note.slug) ? led.multiplyScalar(0.2) : led);
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (l.instanceColor) l.instanceColor.needsUpdate = true;
  }, [books, bases, matches]);

  // New papers filed today pulse once, together, shortly after the room appears.
  useFrame(({ clock }) => {
    const m = bookMesh.current;
    if (!m || isReduced || freshIdx.length === 0) return;
    pulseStart.current ??= clock.elapsedTime + 0.6;
    const t = (clock.elapsedTime - pulseStart.current) / PULSE_S;
    if (t < 0 || t > 1.05) return;
    const amount = t > 1 ? 0 : Math.sin(t * Math.PI) * 0.7;
    for (const i of freshIdx) m.setColorAt(i, tint(bases[i], books[i].note.slug, matches).lerp(LEAF, amount));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  const idOf = (e: ThreeEvent<PointerEvent | MouseEvent>): number | null => (e.instanceId === undefined ? null : e.instanceId);

  return (
    <group>
      <instancedMesh
        key={`books-${books.length}`}
        ref={bookMesh}
        args={[undefined, undefined, books.length]}
        onPointerMove={(e) => {
          e.stopPropagation();
          onHover(idOf(e));
        }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => {
          e.stopPropagation();
          const i = idOf(e);
          if (i !== null) onPick(i);
        }}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.72} metalness={0.06} />
      </instancedMesh>
      <instancedMesh key={`leds-${books.length}`} ref={ledMesh} args={[undefined, undefined, books.length]} raycast={() => null}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
