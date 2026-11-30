"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { makePlaqueTexture, makeSpineTexture } from "../spineTexture";
import { CASE_D, CASE_H, UNDERRATED, caseBoards, type BookSpec, type CaseSpec } from "./layout";

const WOOD = "#1B2F1E";

const CAPTION = "Low citations, high relevance to your taste";

function Plaque({ spec, isActive, onFocus }: { spec: CaseSpec; isActive: boolean; onFocus: (i: number) => void }) {
  const isUnderrated = spec.topic === UNDERRATED;
  const tex = useMemo(
    () => makePlaqueTexture(isUnderrated ? "Underrated gems" : spec.topic, spec.count, isUnderrated ? CAPTION : undefined),
    [spec.topic, spec.count, isUnderrated],
  );
  useEffect(() => () => tex.dispose(), [tex]);
  const height = isUnderrated ? 0.36 : 0.25;
  return (
    <group matrix={spec.matrix} matrixAutoUpdate={false}>
      <mesh
        position={[0, CASE_H + 0.02 + height / 2, CASE_D / 2 + 0.07]}
        onClick={(e) => {
          e.stopPropagation();
          onFocus(spec.index);
        }}
        onPointerOver={() => void (document.body.style.cursor = "pointer")}
        onPointerOut={() => void (document.body.style.cursor = "")}
      >
        <planeGeometry args={[1.15, height]} />
        <meshBasicMaterial map={tex} color={isActive ? "#ffffff" : "#8f998c"} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** All bookcase boards in one instanced draw call, plus an engraved, clickable plaque per case. */
export function Bookcases({ cases, focus, onFocus }: { cases: CaseSpec[]; focus: number; onFocus: (i: number) => void }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const boards = useMemo(() => caseBoards(cases), [cases]);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    boards.forEach((b, i) => m.setMatrixAt(i, b));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [boards]);

  return (
    <group>
      <instancedMesh key={boards.length} ref={mesh} args={[undefined, undefined, boards.length]} raycast={() => null}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={WOOD} roughness={0.85} />
      </instancedMesh>
      {cases.map((c) => (
        <Plaque key={c.index} spec={c} isActive={c.index === focus} onFocus={onFocus} />
      ))}
    </group>
  );
}

/** Titled spines only for the bookcase in front of the reader; everything else stays a plain coloured instance. */
export function SpineTitles({ books, hiddenSlug, matches }: { books: BookSpec[]; hiddenSlug: string | null; matches: Set<string> | null }) {
  const items = useMemo(
    () =>
      books.map((b) => {
        const front = b.local.clone().add(new THREE.Vector3(0, 0, b.size.z / 2 + 0.002));
        const local = new THREE.Matrix4().compose(front, new THREE.Quaternion(), new THREE.Vector3(b.size.x, b.size.y, 1));
        const caseMatrix = b.matrix.clone().multiply(new THREE.Matrix4().compose(b.local, new THREE.Quaternion(), b.size).invert());
        return { b, matrix: caseMatrix.multiply(local), tex: makeSpineTexture(b.note.title, b.color, b.isUnderrated ? "#68EF3F" : undefined) };
      }),
    [books],
  );
  useEffect(() => () => items.forEach((it) => it.tex.dispose()), [items]);

  return (
    <group>
      {items.map(({ b, matrix, tex }) =>
        b.note.slug === hiddenSlug ? null : (
          <mesh key={b.note.slug} matrix={matrix} matrixAutoUpdate={false} raycast={() => null}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={tex} toneMapped={false} transparent opacity={matches && !matches.has(b.note.slug) ? 0.18 : 1} />
          </mesh>
        ),
      )}
    </group>
  );
}
