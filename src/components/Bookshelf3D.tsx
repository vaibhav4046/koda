"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import type * as THREE from "three";
import type { NoteCard } from "@/lib/types";
import { STATUS_COLOR, hashString, spineColor } from "./libraryUtils";
import { makeSpineTexture } from "./spineTexture";
import styles from "./Library.module.css";

interface ShelfProps {
  notes: NoteCard[];
  selected: string | null;
  onSelect: (slug: string) => void;
}

const MAX_BOOKS = 60;
const PER_ROW = 20;
const ROW_GAP = 1.8;
const BOOK_DEPTH = 0.9;
const GAP = 0.025;

interface Placed {
  note: NoteCard;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Row {
  y: number;
  width: number;
  books: Placed[];
}

function layout(notes: NoteCard[]): Row[] {
  const list = notes.slice(0, MAX_BOOKS);
  const rowCount = Math.max(1, Math.ceil(list.length / PER_ROW));
  const perRow = Math.ceil(list.length / rowCount);
  const rows: Row[] = [];
  for (let r = 0; r < rowCount; r++) {
    const slice = list.slice(r * perRow, (r + 1) * perRow);
    const sized = slice.map((note) => {
      const h = hashString(note.slug);
      return { note, width: 0.18 + ((h % 100) / 100) * 0.14, height: 1.1 + (((h >> 8) % 100) / 100) * 0.4 };
    });
    const total = sized.reduce((s, b) => s + b.width + GAP, 0) - GAP;
    const y = ((rowCount - 1) / 2 - r) * ROW_GAP;
    let cursor = -total / 2;
    const books = sized.map((b) => {
      const placed = { ...b, x: cursor + b.width / 2, y: y + b.height / 2 };
      cursor += b.width + GAP;
      return placed;
    });
    rows.push({ y, width: total + 0.5, books });
  }
  return rows;
}

function Book({ book, isSelected, onSelect }: { book: Placed; isSelected: boolean; onSelect: (slug: string) => void }) {
  const ref = useRef<THREE.Group>(null);
  const [isHovered, setHovered] = useState(false);
  const color = spineColor(book.note.tags[0]);
  const texture = useMemo(() => makeSpineTexture(book.note.title, color), [book.note.title, color]);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const target = book.y + (isHovered || isSelected ? 0.14 : 0);
    g.position.y += (target - g.position.y) * Math.min(1, dt * 10);
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    setHovered(false);
    document.body.style.cursor = "";
  };
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  return (
    <group
      ref={ref}
      position={[book.x, book.y, 0]}
      onPointerOver={over}
      onPointerOut={out}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(book.note.slug);
      }}
    >
      <mesh>
        <boxGeometry args={[book.width, book.height, BOOK_DEPTH]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0, BOOK_DEPTH / 2 + 0.001]}>
        <planeGeometry args={[book.width, book.height]} />
        <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.28} roughness={0.7} />
      </mesh>
      <mesh position={[0, book.height / 2 - 0.08, BOOK_DEPTH / 2 + 0.012]}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshStandardMaterial color={STATUS_COLOR[book.note.status]} emissive={STATUS_COLOR[book.note.status]} emissiveIntensity={2.2} toneMapped={false} />
      </mesh>
      {isHovered && (
        <Html position={[0, book.height / 2 + 0.2, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className={styles.tooltip}>
            <span className="serif">{book.note.title}</span>
            <span className={styles.tooltipMeta}>
              {book.note.tags[0] ?? "untagged"} · {book.note.status}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

function Shelf({ notes, selected, onSelect, interacting }: ShelfProps & { interacting: RefObject<boolean> }) {
  const group = useRef<THREE.Group>(null);
  const rows = useMemo(() => layout(notes), [notes]);
  const isReduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useFrame(({ clock }, dt) => {
    const g = group.current;
    if (!g || isReduced) return;
    const target = interacting.current ? g.rotation.y : Math.sin(clock.elapsedTime * 0.18) * 0.07;
    g.rotation.y += (target - g.rotation.y) * Math.min(1, dt * 2);
    g.position.y = interacting.current ? g.position.y : Math.sin(clock.elapsedTime * 0.25) * 0.04;
  });

  return (
    <group ref={group}>
      {rows.map((row) => (
        <group key={row.y}>
          <mesh position={[0, row.y - 0.03, 0]}>
            <boxGeometry args={[row.width, 0.06, BOOK_DEPTH + 0.25]} />
            <meshStandardMaterial color="#0B160C" roughness={0.8} />
          </mesh>
          {row.books.map((b) => (
            <Book key={b.note.slug} book={b} isSelected={selected === b.note.slug} onSelect={onSelect} />
          ))}
        </group>
      ))}
    </group>
  );
}

export default function Bookshelf3D({ notes, selected, onSelect }: ShelfProps) {
  const interacting = useRef(false);
  const rowCount = Math.max(1, Math.ceil(Math.min(notes.length, MAX_BOOKS) / PER_ROW));
  const perRow = Math.ceil(Math.min(notes.length, MAX_BOOKS) / rowCount);
  // Frame the widest row (≈0.3 units per book) or the stack height, whichever needs more room.
  const distance = Math.max(3.4, perRow * 0.3 * 1.6 + 1.2, rowCount * 1.5 + 1.8);

  return (
    <div className={styles.canvasWrap} role="img" aria-label={`3D bookshelf of ${notes.length} vault notes. Use the list view for keyboard navigation.`}>
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.4, distance], fov: 40 }} gl={{ antialias: true }}>
        <color attach="background" args={["#122314"]} />
        <fog attach="fog" args={["#122314", distance - 1.5, distance + 7]} />
        <ambientLight intensity={0.3} color="#E7F9DD" />
        <directionalLight position={[2.5, 3, 5]} intensity={1.2} color="#F2F5EB" />
        <directionalLight position={[0, 2.5, -5]} intensity={2.2} color="#68EF3F" />
        <pointLight position={[0, 1, 4]} intensity={6} distance={10} color="#E7F9DD" />
        <Shelf notes={notes} selected={selected} onSelect={onSelect} interacting={interacting} />
        <OrbitControls
          enablePan={false}
          enableDamping
          minPolarAngle={Math.PI / 2 - 0.28}
          maxPolarAngle={Math.PI / 2 + 0.14}
          minAzimuthAngle={-0.5}
          maxAzimuthAngle={0.5}
          minDistance={distance - 2.5}
          maxDistance={distance + 3}
          onStart={() => {
            interacting.current = true;
          }}
          onEnd={() => {
            interacting.current = false;
          }}
        />
      </Canvas>
    </div>
  );
}
